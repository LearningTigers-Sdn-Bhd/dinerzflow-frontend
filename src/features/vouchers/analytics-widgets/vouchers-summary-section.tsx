import { Percent, Ticket, TicketCheck, Users } from "lucide-react";
import { StatCard } from "@/features/restaurants/analytics/components/stat-card";
import type { VoucherAnalyticsSummary } from "@/server/api/analytics/schema";

interface VouchersSummarySectionProps {
	summary: VoucherAnalyticsSummary;
}

export function VouchersSummarySection({
	summary,
}: VouchersSummarySectionProps) {
	return (
		<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
			<StatCard
				title="Total Distributed"
				value={summary.total_distributed.toLocaleString()}
				icon={Users}
				description={`${summary.total_vouchers} templates total`}
			/>
			<StatCard
				title="Active Vouchers"
				value={summary.active_vouchers.toLocaleString()}
				icon={Ticket}
				description="Currently claimable or usable"
			/>
			<StatCard
				title="Total Redeemed"
				value={summary.total_redeemed.toLocaleString()}
				icon={TicketCheck}
				description="Successfully used by customers"
			/>
			<StatCard
				title="Redemption Rate"
				value={`${summary.redemption_rate.toFixed(1)}%`}
				icon={Percent}
				description="Percentage of distributed vouchers used"
			/>
		</div>
	);
}
