import {
	BarChart,
	Building2,
	CalendarDays,
	Megaphone,
	TicketPercent,
} from "lucide-react";
import { useAuth } from "@/components/provider/auth-provider";
import type { DashboardOverview } from "@/server/api/dashboard";
import { DashboardGreeting } from "./components/dashboard-greeting";
import { MetricCard } from "./components/metric-card";
import { QuickNav } from "./components/quick-nav";
import { RecentRestaurantsTable } from "./components/recent-restaurants-table";

export function DashboardPage({ overview }: { overview: DashboardOverview }) {
	const { session } = useAuth();

	return (
		<div className="space-y-8">
			<div className="grid gap-6 lg:grid-cols-3 items-stretch">
				<div className="lg:col-span-2">
					<DashboardGreeting
						name={session?.name}
						email={session?.email}
						role={session?.role}
						imageToken={session?.image_token}
					/>
				</div>
				<QuickNav />
			</div>

			<section className="space-y-6">
				<div>
					<div className="flex items-center gap-4">
						<h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
							<BarChart className="h-4 w-4" />
							Platform Metrics
						</h3>
						<div className="h-px flex-1 bg-border/60" />
					</div>
				</div>
				<div className="grid gap-3 grid-cols-2 xl:grid-cols-4">
					<MetricCard
						title="Restaurants"
						value={overview.metrics.total_restaurants}
						description="Accessible restaurants"
						icon={Building2}
					/>
					<MetricCard
						title="Weekly Bookings"
						value={overview.metrics.weekly_bookings}
						description="Reservations this week"
						icon={CalendarDays}
					/>
					<MetricCard
						title="Active Vouchers"
						value={overview.metrics.active_vouchers}
						description="Currently active"
						icon={TicketPercent}
					/>
					<MetricCard
						title="Unread Alerts"
						value={overview.metrics.unread_alerts}
						description="Attention required"
						icon={Megaphone}
					/>
				</div>
			</section>

			<RecentRestaurantsTable restaurants={overview.recent_restaurants} />
		</div>
	);
}
