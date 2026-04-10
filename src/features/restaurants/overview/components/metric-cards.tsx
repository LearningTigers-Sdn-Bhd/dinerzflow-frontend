import { Calendar, Ticket, Users } from "lucide-react";
import type { Restaurant } from "@/server/api/restaurants/schema";

interface MetricCardsProps {
	metrics: NonNullable<Restaurant["overview"]>["metrics"] | undefined;
}

export function MetricCards({ metrics }: MetricCardsProps) {
	if (!metrics) return null;

	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<div className="rounded-xl border border-rose-100/50 bg-muted/30 p-3 shadow-xs">
				<div className="mb-1 flex items-center gap-2">
					<Ticket className="h-4 w-4 text-rose-500" />
					<span className="font-medium text-xs">Vouchers</span>
				</div>
				<p className="font-bold text-2xl">{metrics.active_vouchers ?? 0}</p>
				<p className="text-[10px] text-muted-foreground">Active in system</p>
			</div>
			<div className="rounded-xl border border-rose-100/50 bg-muted/30 p-3 shadow-xs">
				<div className="mb-1 flex items-center gap-2">
					<Users className="h-4 w-4 text-rose-500" />
					<span className="font-medium text-xs">Customers</span>
				</div>
				<p className="font-bold text-2xl">{metrics.new_customers ?? 0}</p>
				<p className="text-[10px] text-muted-foreground">Joined today</p>
			</div>
			{metrics.bookings !== null && (
				<div className="rounded-xl border border-rose-100/50 bg-muted/30 p-3 shadow-xs">
					<div className="mb-1 flex items-center gap-2">
						<Calendar className="h-4 w-4 text-rose-500" />
						<span className="font-medium text-xs">Bookings</span>
					</div>
					<p className="font-bold text-2xl">{metrics.bookings}</p>
					<p className="text-[10px] text-muted-foreground">For today</p>
				</div>
			)}
		</div>
	);
}
