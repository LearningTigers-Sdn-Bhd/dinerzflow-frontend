import { formatDistanceToNow } from "date-fns";
import { TicketCheck } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card";
import { formatToLocal } from "@/lib/datetime";
import type { RecentActivity } from "@/server/api/analytics/schema";

interface RecentActivityListProps {
	activities: RecentActivity[];
	timezone: string;
}

function VoucherHoverCard({ activity }: { activity: RecentActivity }) {
	return (
		<HoverCard>
			<HoverCardTrigger className="cursor-default underline-offset-4 hover:underline font-medium">
				{activity.voucher_name}
			</HoverCardTrigger>
			<HoverCardContent side="top" align="start">
				<div className="space-y-1.5">
					<p className="font-semibold text-sm">{activity.voucher_name}</p>
					<div className="text-xs text-muted-foreground space-y-0.5">
						<p>
							Code:{" "}
							<span className="font-mono text-foreground">
								{activity.voucher_code}
							</span>
						</p>
						<p>Action: {activity.action}</p>
					</div>
				</div>
			</HoverCardContent>
		</HoverCard>
	);
}

export function RecentActivityList({
	activities,
	timezone,
}: RecentActivityListProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Recent Redemptions</CardTitle>
				<CardDescription>
					Latest voucher claims across the restaurant
				</CardDescription>
			</CardHeader>
			<CardContent>
				{activities.length === 0 ? (
					<div className="flex items-center justify-center py-12 text-sm text-muted-foreground border border-dashed rounded-md">
						No recent activity found.
					</div>
				) : (
					<div className="divide-y">
						{activities.map((activity) => (
							<div
								key={`${activity.voucher_code}-${activity.timestamp}`}
								className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
							>
								<div className="shrink-0 rounded-md bg-primary/10 p-2">
									<TicketCheck className="h-4 w-4 text-primary" />
								</div>
								<p className="flex-1 text-sm">
									<span className="font-mono italic text-muted-foreground">
										{formatToLocal(activity.timestamp, timezone, "HH:mm")}
									</span>
									{"  "}
									{activity.customer_name} {activity.action}{" "}
									<VoucherHoverCard activity={activity} />
								</p>
								<span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
									{formatDistanceToNow(new Date(activity.timestamp), {
										addSuffix: true,
									})}
								</span>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
