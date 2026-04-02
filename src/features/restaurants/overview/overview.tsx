import { History } from "lucide-react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { ActivityFeed } from "./components/activity-feed";
import { MetricCards } from "./components/metric-cards";
import { NavigationActions } from "./components/navigation-actions";
import { QuickCreateActions } from "./components/quick-create-actions";
import { RestaurantInfoCard } from "./components/restaurant-info-card";
import { StatusMetaCard } from "./components/status-meta-card";
import { useOverviewContext } from "./overview-context";

export function OverviewDetails({ restaurant }: { restaurant: Restaurant }) {
	const {
		permissions: { canEditRestaurant },
	} = useOverviewContext();

	const metrics = restaurant.overview?.metrics;
	const activity = restaurant.overview?.recent_activity || [];
	return (
		<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
			{/* Row 1: Info, Create, Navigation */}
			<RestaurantInfoCard restaurant={restaurant} />
			{canEditRestaurant && <QuickCreateActions restaurant={restaurant} />}
			<NavigationActions restaurant={restaurant} />

			{/* Row 2: Activity & Metrics (col-span 2), Status & Meta */}
			<Card className="md:col-span-2 lg:col-span-2 border-rose-100/50 shadow-sm">
				<CardHeader className="pb-3">
					<div className="flex items-center justify-between">
						<CardTitle className="text-sm font-medium flex items-center gap-2">
							<History className="h-4 w-4 text-rose-500" />
							Activity & Metrics
						</CardTitle>
					</div>
					<CardDescription className="text-xs">
						Real-time overview of restaurant performance
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6">
					<MetricCards metrics={metrics} />
					<Separator className="bg-border/40" />
					<ActivityFeed activity={activity} />
				</CardContent>
			</Card>

			<StatusMetaCard restaurant={restaurant} />
		</div>
	);
}
