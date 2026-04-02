import { Calendar, Ticket, Users } from "lucide-react";
import type { Restaurant } from "@/server/api/restaurants/schema";

interface MetricCardsProps {
	metrics: NonNullable<Restaurant["overview"]>["metrics"] | undefined;
}

export function MetricCards({ metrics }: MetricCardsProps) {
	if (!metrics) return null;

	return (
		<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div className="bg-muted/30 p-3 rounded-xl border border-rose-100/50 shadow-xs">
				<div className="flex items-center gap-2 mb-1">
					<Ticket className="h-4 w-4 text-rose-500" />
					<span className="text-xs font-medium">Vouchers</span>
				</div>
				<p className="text-2xl font-bold">{metrics.active_vouchers ?? 0}</p>
				<p className="text-[10px] text-muted-foreground">Active in system</p>
			</div>
			<div className="bg-muted/30 p-3 rounded-xl border border-rose-100/50 shadow-xs">
				<div className="flex items-center gap-2 mb-1">
					<Users className="h-4 w-4 text-rose-500" />
					<span className="text-xs font-medium">Customers</span>
				</div>
				<p className="text-2xl font-bold">{metrics.new_customers ?? 0}</p>
				<p className="text-[10px] text-muted-foreground">Joined today</p>
			</div>
			{metrics.bookings !== null && (
				<div className="bg-muted/30 p-3 rounded-xl border border-rose-100/50 shadow-xs">
					<div className="flex items-center gap-2 mb-1">
						<Calendar className="h-4 w-4 text-rose-500" />
						<span className="text-xs font-medium">Bookings</span>
					</div>
					<p className="text-2xl font-bold">{metrics.bookings}</p>
					<p className="text-[10px] text-muted-foreground">For today</p>
				</div>
			)}
		</div>
	);
}
