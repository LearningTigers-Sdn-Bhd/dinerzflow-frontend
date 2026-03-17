import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { VouchersAnalyticsPage } from "@/features/restaurants/analytics/vouchers/vouchers-analytics-page";
import { voucherAnalyticsQueryOptions } from "@/server/api/analytics";

const todayIso = () => new Date().toISOString().slice(0, 10);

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
	loader: ({ context: { queryClient }, params, deps }) =>
		queryClient.ensureQueryData(
			voucherAnalyticsQueryOptions(
				params.publicId,
				deps.period,
				deps.startDate,
			),
		),
	component: VouchersAnalyticsRouteComponent,
});

function VouchersAnalyticsRouteComponent() {
	const { publicId } = Route.useParams();
	const { period, startDate } = Route.useSearch();
	const navigate = Route.useNavigate();

	const { data } = useSuspenseQuery(
		voucherAnalyticsQueryOptions(publicId, period, startDate),
	);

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
