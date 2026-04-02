import { queryOptions } from "@tanstack/react-query";
import { getCurrentLocalDate, UI_TIME_ZONE } from "@/lib/datetime";
import { getVoucherAnalyticsFn } from "./functions";

export const analyticsKeys = {
	all: ["analytics"] as const,
	restaurant: (restaurantPublicId: string) =>
		[...analyticsKeys.all, restaurantPublicId] as const,
	vouchers: (restaurantPublicId: string, period: number, startDate: string) =>
		[
			...analyticsKeys.restaurant(restaurantPublicId),
			"vouchers",
			{ period, startDate },
		] as const,
};

export const voucherAnalyticsQueryOptions = (
	restaurantPublicId: string,
	period = 7,
	startDate?: string,
	timezone = UI_TIME_ZONE,
) =>
	queryOptions({
		queryKey: analyticsKeys.vouchers(
			restaurantPublicId,
			period,
			startDate ?? getCurrentLocalDate(timezone),
		),
		queryFn: async () => {
			const result = await getVoucherAnalyticsFn({
				data: {
					restaurantPublicId,
					period,
					startDate: startDate ?? getCurrentLocalDate(timezone),
				},
			});
			return (
				result.data ?? {
					summary: {
						total_vouchers: 0,
						active_vouchers: 0,
						total_distributed: 0,
						total_redeemed: 0,
						redemption_rate: 0,
					},
					top_vouchers: [],
					recent_activity: [],
					redemption_trends: [],
				}
			);
		},
	});
