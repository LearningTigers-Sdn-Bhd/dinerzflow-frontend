import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { z } from "zod";
import { VouchersAnalyticsPage } from "@/features/restaurants/analytics/vouchers/vouchers-analytics-page";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { getCurrentLocalDate, UI_TIME_ZONE } from "@/lib/datetime";
import { voucherAnalyticsQueryOptions } from "@/server/api/analytics";
import { restaurantQueryOptions } from "@/server/api/restaurants";

type Period = 7 | 14 | 21;

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/analytics/vouchers",
)({
	validateSearch: z.object({
		period: z
			.union([z.literal(7), z.literal(14), z.literal(21)])
			.catch(7 as Period)
			.default(7 as Period),
		startDate: z.string().optional().catch(undefined),
	}),
	loaderDeps: ({ search }) => ({
		period: search.period,
		startDate: search.startDate,
	}),
	loader: async ({ context: { queryClient }, params, deps }) => {
		const restaurantData = await queryClient.ensureQueryData(
			restaurantQueryOptions(params.publicId),
		);
		const restaurantTimezone = restaurantData.data.timezone || UI_TIME_ZONE;
		const effectiveStartDate =
			deps.startDate || getCurrentLocalDate(restaurantTimezone);

		await queryClient.ensureQueryData(
			voucherAnalyticsQueryOptions(
				params.publicId,
				deps.period,
				effectiveStartDate,
				restaurantTimezone,
			),
		);

		return {
			restaurant: restaurantData.data,
			startDate: effectiveStartDate,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Vouchers Analytics] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: VouchersAnalyticsRouteComponent,
});

function VouchersAnalyticsRouteComponent() {
	const { publicId } = Route.useParams();
	const { period, startDate } = Route.useSearch();
	const navigate = Route.useNavigate();

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;
	const restaurantTimezone = restaurant.timezone || UI_TIME_ZONE;
	const effectiveStartDate =
		startDate || getCurrentLocalDate(restaurantTimezone);

	const { data } = useSuspenseQuery(
		voucherAnalyticsQueryOptions(
			publicId,
			period,
			effectiveStartDate,
			restaurantTimezone,
		),
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Analytics", link: `/restaurants/${publicId}/analytics` },
			{ label: "Vouchers", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	function handlePeriodChange(newPeriod: Period) {
		navigate({
			search: (prev) => ({ ...prev, period: newPeriod }),
		});
	}

	function handleDateChange(newDate: string) {
		navigate({
			search: (prev) => ({ ...prev, startDate: newDate }),
		});
	}

	return (
		<VouchersAnalyticsPage
			data={data}
			restaurantPublicId={publicId}
			restaurantTimezone={restaurantTimezone}
			period={period}
			startDate={effectiveStartDate}
			onPeriodChange={handlePeriodChange}
			onDateChange={handleDateChange}
		/>
	);
}
