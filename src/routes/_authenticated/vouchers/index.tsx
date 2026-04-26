import { createFileRoute, redirect } from "@tanstack/react-router";
import { VoucherManagementPage } from "@/features/vouchers/voucher-management-page";
import { getCurrentLocalDate, UI_TIME_ZONE } from "@/lib/datetime";
import { voucherAnalyticsQueryOptions } from "@/server/api/analytics";
import { restaurantsQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

const restaurantLookupSearch = {
	...restaurantSearchDefaults,
	lifecycle_state: "all" as const,
	per_page: 100,
};

export const Route = createFileRoute("/_authenticated/vouchers/")({
	loader: async ({ context: { queryClient } }) => {
		const restaurantsResponse = await queryClient.ensureQueryData(
			restaurantsQueryOptions(restaurantLookupSearch),
		);

		if ((restaurantsResponse.data ?? []).length === 0) {
			throw redirect({
				to: "/dashboard",
			});
		}

		await queryClient.ensureQueryData(
			voucherAnalyticsQueryOptions(
				undefined,
				7,
				getCurrentLocalDate(UI_TIME_ZONE),
				UI_TIME_ZONE,
			),
		);
	},
	head: () => ({
		meta: [
			{
				title: "[Voucher Management] | DinerzFlow",
			},
		],
	}),
	component: VoucherManagementPage,
});
