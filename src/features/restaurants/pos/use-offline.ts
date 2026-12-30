import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/provider/auth-provider";
import {
	posKeys,
	posMenuQueryOptions,
	posPromotionsQueryOptions,
	posShiftQueryOptions,
} from "@/server/api/pos";
import { pingPosFn, sendPosOfflineSaleFn } from "@/server/api/pos/functions";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { readSetting, subscribeToSettings } from "./device";
import {
	type OfflineShop,
	parsePending,
	pendingText,
	removePending,
	savePending,
	saveShop,
	shopKey,
} from "./offline";
import { usePosRegister } from "./use-pos-register";

const CHECK_INTERVAL = 10_000;
const CHECK_TIMEOUT = 6_000;

/** Sales made on this device that the server does not have yet. */
export function usePendingSales(publicId: string) {
	const text = useSyncExternalStore(
		subscribeToSettings,
		() => pendingText(publicId),
		() => "[]",
	);
	return useMemo(() => parsePending(text), [text]);
}

/** What this device may sell, or null after somebody signed out, also in another tab. */
export function useShop(publicId: string): OfflineShop | null {
	const text = useSyncExternalStore(
		subscribeToSettings,
		() => readSetting(shopKey(publicId)),
		() => null,
	);
	return useMemo(() => (text ? JSON.parse(text) : null), [text]);
}

async function sendPending(publicId: string): Promise<number> {
	let sent = 0;
	for (const { sale } of parsePending(pendingText(publicId))) {
		try {
			await sendPosOfflineSaleFn({ data: { restaurantId: publicId, sale } });
			removePending(publicId, sale.id);
			sent += 1;
		} catch (error) {
			// Stays on this device and is tried again. The server records a sale only once.
			savePending(publicId, { sale, error: (error as Error).message });
		}
	}
	return sent;
}

/** Watches the connection, and sends the waiting sales as soon as the server answers. */
export function useOffline(publicId: string) {
	const queryClient = useQueryClient();
	const pending = usePendingSales(publicId);
	const connection = useQuery({
		queryKey: ["pos-connection"],
		queryFn: () => pingPosFn({ signal: AbortSignal.timeout(CHECK_TIMEOUT) }),
		refetchInterval: CHECK_INTERVAL,
		refetchIntervalInBackground: true,
		retry: 1,
		// Also while the browser says it is offline, which it can be wrong about.
		networkMode: "always",
	});

	// biome-ignore lint/correctness/useExhaustiveDependencies: every successful check is a moment to send.
	useEffect(() => {
		if (!connection.isSuccess) return;
		const send = async () => {
			const sent = await sendPending(publicId);
			if (sent === 0) return;
			toast.success(
				`${sent} offline ${sent === 1 ? "sale" : "sales"} recorded`,
			);
			queryClient.invalidateQueries({ queryKey: posKeys.all(publicId) });
		};
		// Browsers without locks, such as on a plain http address. The server records a sale only once anyway.
		if (!navigator.locks) {
			send();
			return;
		}
		// One tab at a time.
		navigator.locks.request(
			`pos-offline-${publicId}`,
			{ ifAvailable: true },
			async (lock) => {
				if (lock) await send();
			},
		);
	}, [connection.isSuccess, connection.dataUpdatedAt, publicId, queryClient]);

	return {
		isOffline: connection.isError,
		isChecking: connection.isPending,
		pending,
	};
}

/** Keeps this device ready to sell without internet: the menu, the rates and the page itself. */
export function useOfflineReady(restaurant: Restaurant) {
	const publicId = restaurant.id;
	const { data: categories } = useQuery(posMenuQueryOptions(publicId));
	const { data: promotions } = useQuery(posPromotionsQueryOptions(publicId));
	const { session } = useAuth();
	const cashier = session?.name || session?.email;
	const { register } = usePosRegister(publicId);
	const { data: shift } = useQuery({
		...posShiftQueryOptions(publicId, register?.id),
		enabled: Boolean(register),
	});
	const config = restaurant.features?.find(
		(feature) => feature.feature === "native_pos",
	)?.config;

	useEffect(() => {
		if (!categories || !promotions || !cashier) return;
		try {
			saveShop(publicId, {
				name: restaurant.name,
				timezone: restaurant.timezone,
				serviceChargeRate: String(config?.service_charge_rate ?? 0),
				taxRate: String(config?.tax_rate ?? 0),
				cashRounding: config?.cash_rounding ?? true,
				registerId: register?.id ?? null,
				shiftId: shift?.id ?? null,
				cashier,
				promotions,
				categories: categories.map((category) => ({
					...category,
					items: category.items.map((item) => ({
						...item,
						recipe: [],
						image_url: null,
					})),
				})),
			});
		} catch {
			toast.error(
				"This device has no space left, so it cannot sell without internet.",
			);
		}
	}, [
		categories,
		promotions,
		cashier,
		register?.id,
		shift?.id,
		restaurant,
		publicId,
		config,
	]);

	useEffect(() => {
		// The dev server changes its files all the time, so there is nothing to keep.
		if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
		navigator.serviceWorker
			.register("/pos-sw.js", { scope: "/pos" })
			.then(() => navigator.serviceWorker.ready)
			.then((registration) => {
				registration.active?.postMessage({
					type: "save-offline-page",
					url: `/pos/offline/${publicId}`,
				});
				// Asks the browser not to clear the waiting sales when the disk is full.
				return navigator.storage?.persist?.();
			})
			.catch(() => undefined);
	}, [publicId]);
}
