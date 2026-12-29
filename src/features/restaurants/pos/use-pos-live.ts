import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { posKeys } from "@/server/api/pos";
import { getPosLiveUrlFn } from "@/server/api/pos/functions";

const IDENTIFIER = JSON.stringify({ channel: "PosChannel" });
const MAX_WAIT = 60_000;

/** Reloads the POS data on screen as soon as another till, the kitchen or a diner changes it. */
export function usePosLive(restaurantId: string) {
	const queryClient = useQueryClient();

	useEffect(() => {
		let socket: WebSocket | undefined;
		let retryTimer: ReturnType<typeof setTimeout>;
		let reloadTimer: ReturnType<typeof setTimeout>;
		let failures = 0;
		let stopped = false;

		// One sale sends several messages, so they share one reload.
		const reload = () => {
			clearTimeout(reloadTimer);
			reloadTimer = setTimeout(
				() =>
					queryClient.invalidateQueries({
						queryKey: posKeys.all(restaurantId),
					}),
				200,
			);
		};

		const retry = () => {
			if (stopped) return;
			failures += 1;
			retryTimer = setTimeout(
				connect,
				Math.min(1000 * 2 ** failures, MAX_WAIT),
			);
		};

		const connect = async () => {
			try {
				const url = await getPosLiveUrlFn({ data: restaurantId });
				if (stopped) return;
				const opened = new WebSocket(url, "actioncable-v1-json");
				socket = opened;
				opened.onclose = retry;
				opened.onmessage = ({ data }) => {
					const message = JSON.parse(data);
					if (message.type === "welcome") {
						opened.send(
							JSON.stringify({ command: "subscribe", identifier: IDENTIFIER }),
						);
					} else if (message.type === "confirm_subscription") {
						// Catches up on what changed while the connection was down.
						if (failures > 0) reload();
						failures = 0;
					} else if (message.message) {
						reload();
					}
				};
			} catch {
				// Screens still poll, so a missing live connection only makes them slower.
				retry();
			}
		};

		connect();
		return () => {
			stopped = true;
			clearTimeout(retryTimer);
			clearTimeout(reloadTimer);
			socket?.close();
		};
	}, [queryClient, restaurantId]);
}
