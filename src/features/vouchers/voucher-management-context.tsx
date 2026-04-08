import { useQueryClient } from "@tanstack/react-query";
import {
	createContext,
	type ReactNode,
	useContext,
	useMemo,
	useState,
} from "react";
import { getCurrentLocalDate, UI_TIME_ZONE } from "@/lib/datetime";
import { analyticsKeys } from "@/server/api/analytics";
import type { Restaurant } from "@/server/api/restaurants";
import { redeemVoucherFn, verifyVoucherFn } from "@/server/api/vouchers";

type Period = 7 | 14 | 21;

type VoucherManagementContextValue = {
	selectedRestaurantId: string;
	setSelectedRestaurantId: (value: string) => void;
	period: Period;
	setPeriod: (value: Period) => void;
	startDate: string;
	setStartDate: (value: string) => void;
	effectiveTimezone: string;
	verifyVoucher: (query: string) => ReturnType<typeof verifyVoucherFn>;
	redeemVoucher: (args: {
		publicId?: string;
		code?: string;
		originalPrice: number;
		finalPrice: number;
		discountedPrice: number;
	}) => Promise<{ success: boolean; message: string }>;
};

const VoucherManagementContext =
	createContext<VoucherManagementContextValue | null>(null);

interface VoucherManagementProviderProps {
	restaurants: Restaurant[];
	children: ReactNode;
}

export function VoucherManagementProvider({
	restaurants,
	children,
}: VoucherManagementProviderProps) {
	const queryClient = useQueryClient();
	const [selectedRestaurantId, setSelectedRestaurantId] = useState("all");
	const [period, setPeriod] = useState<Period>(7);
	const [startDate, setStartDate] = useState(getCurrentLocalDate(UI_TIME_ZONE));

	const effectiveTimezone = useMemo(() => {
		if (selectedRestaurantId === "all") {
			return UI_TIME_ZONE;
		}

		const selectedRestaurant = restaurants.find(
			(restaurant) => restaurant.public_id === selectedRestaurantId,
		);

		return selectedRestaurant?.timezone || UI_TIME_ZONE;
	}, [selectedRestaurantId, restaurants]);

	const value = useMemo<VoucherManagementContextValue>(
		() => ({
			selectedRestaurantId,
			setSelectedRestaurantId,
			period,
			setPeriod,
			startDate,
			setStartDate,
			effectiveTimezone,
			verifyVoucher: (query) => verifyVoucherFn({ data: { query } }),
			redeemVoucher: async (args) => {
				const result = await redeemVoucherFn({ data: args });
				await queryClient.invalidateQueries({
					queryKey: analyticsKeys.all,
				});
				return result;
			},
		}),
		[selectedRestaurantId, period, startDate, effectiveTimezone, queryClient],
	);

	return (
		<VoucherManagementContext.Provider value={value}>
			{children}
		</VoucherManagementContext.Provider>
	);
}

export function useVoucherManagement() {
	const context = useContext(VoucherManagementContext);
	if (!context) {
		throw new Error(
			"useVoucherManagement must be used within VoucherManagementProvider",
		);
	}

	return context;
}
