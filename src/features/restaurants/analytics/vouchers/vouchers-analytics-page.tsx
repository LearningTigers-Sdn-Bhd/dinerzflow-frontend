import { RecentActivityList } from "@/features/vouchers/analytics-widgets/recent-activity-list";
import { RedemptionTrendsChart } from "@/features/vouchers/analytics-widgets/redemption-trends-chart";
import { TopVouchersTable } from "@/features/vouchers/analytics-widgets/top-vouchers-table";
import { VouchersSummarySection } from "@/features/vouchers/analytics-widgets/vouchers-summary-section";
import type { VoucherAnalyticsResponse } from "@/server/api/analytics/schema";

type Period = 7 | 14 | 21;

interface VouchersAnalyticsPageProps {
	data: VoucherAnalyticsResponse;
	restaurantPublicId: string;
	restaurantTimezone: string;
	period: Period;
	startDate: string;
	onPeriodChange: (period: Period) => void;
	onDateChange: (date: string) => void;
}

export function VouchersAnalyticsPage({
	data,
	period,
	startDate,
	restaurantTimezone,
	onPeriodChange,
	onDateChange,
}: VouchersAnalyticsPageProps) {
	return (
		<div className="flex flex-col gap-6">
			{/* Row 1: Stat cards */}
			<VouchersSummarySection summary={data.summary} />

			{/* Row 2: Redemption trends — full width */}
			<RedemptionTrendsChart
				trends={data.redemption_trends}
				period={period}
				startDate={startDate}
				timezone={restaurantTimezone}
				onPeriodChange={onPeriodChange}
				onDateChange={onDateChange}
			/>

			{/* Row 3: 3-col grid — recent redemptions (2/3) + top vouchers (1/3) */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<div className="lg:col-span-2">
					<RecentActivityList
						activities={data.recent_activity}
						timezone={restaurantTimezone}
					/>
				</div>
				<div className="lg:col-span-1">
					<TopVouchersTable vouchers={data.top_vouchers} />
				</div>
			</div>
		</div>
	);
}
