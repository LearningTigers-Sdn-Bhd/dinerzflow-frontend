import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { z } from "zod";
import { VouchersAnalyticsPage } from "@/features/restaurants/analytics/vouchers/vouchers-analytics-page";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { toMytDateOnly } from "@/lib/datetime";
import { voucherAnalyticsQueryOptions } from "@/server/api/analytics";
import { restaurantQueryOptions } from "@/server/api/restaurants";

const todayIso = () => toMytDateOnly();

type Period = 7 | 14 | 21;

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/analytics/vouchers",
)({
	validateSearch: z.object({
		period: z
			.union([z.literal(7), z.literal(14), z.literal(21)])
			.catch(7 as Period)
			.default(7 as Period),
		startDate: z.string().catch(todayIso).default(todayIso()),
	}),
	loaderDeps: ({ search }) => ({
		period: search.period,
		startDate: search.startDate,
	}),
	loader: async ({ context: { queryClient }, params, deps }) => {
		const [_, restaurantData] = await Promise.all([
			queryClient.ensureQueryData(
				voucherAnalyticsQueryOptions(
					params.publicId,
					deps.period,
					deps.startDate,
				),
			),
			queryClient.ensureQueryData(restaurantQueryOptions(params.publicId)),
		]);

		return {
			restaurant: restaurantData.data,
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

	const { data } = useSuspenseQuery(
		voucherAnalyticsQueryOptions(publicId, period, startDate),
	);

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;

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
			period={period}
			startDate={startDate}
			onPeriodChange={handlePeriodChange}
			onDateChange={handleDateChange}
		/>
	);
}
