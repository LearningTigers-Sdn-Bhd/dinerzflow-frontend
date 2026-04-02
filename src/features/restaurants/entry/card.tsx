import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatUtcToMyt } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	type RestaurantActionHandlers,
	RestaurantActionMenu,
} from "./data/action-menu";

type RestaurantCardProps = React.ComponentPropsWithoutRef<typeof Card> & {
	restaurant: Restaurant;
	actions: RestaurantActionHandlers;
};

export function RestaurantCard({
	restaurant,
	actions,
	className,
	...props
}: RestaurantCardProps) {
	const isArchived = restaurant.deleted_at !== null;

	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
				<div className="space-y-1">
					<CardTitle className="text-base font-bold">
						{restaurant.name}
					</CardTitle>
					<p className="text-xs text-muted-foreground">
						Created {formatUtcToMyt(restaurant.created_at, "MMM dd, yyyy")}
					</p>
				</div>
				<RestaurantActionMenu restaurant={restaurant} actions={actions} />
			</CardHeader>
			<CardContent className="p-4 pt-0">
				<div className="flex flex-col gap-2">
					<div className="text-sm text-muted-foreground line-clamp-1">
						{restaurant.description || "No description"}
					</div>
					<div className="flex items-center gap-2">
						<Badge variant={isArchived ? "outline" : "default"}>
							{isArchived ? "Archived" : "Visible"}
						</Badge>
						<Badge variant={restaurant.active_status ? "default" : "secondary"}>
							{restaurant.active_status ? "Active" : "Inactive"}
						</Badge>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
