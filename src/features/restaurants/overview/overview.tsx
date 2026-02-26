import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import type { Restaurant } from "@/server/api/restaurants/schema";

export function OverviewDetails({ restaurant }: { restaurant: Restaurant }) {
	const isArchived = restaurant.deleted_at !== null;
	const { canEditRestaurant } = useRestaurantPermissions(restaurant);

	return (
		<div className="grid gap-4 md:grid-cols-2">
			<Card>
				<CardHeader>
					<CardTitle className="text-sm font-medium">
						Basic Information
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Name</Label>
						<p className="text-sm font-medium">{restaurant.name}</p>
					</div>
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Slug</Label>
						<p className="text-sm font-mono">{restaurant.slug}</p>
					</div>
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Description</Label>
						<p className="text-sm">
							{restaurant.description || "No description provided."}
						</p>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-sm font-medium">
						Status & Settings
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					{canEditRestaurant && (
						<>
							<div className="flex items-center justify-between">
								<Label className="text-xs text-muted-foreground">
									Visibility
								</Label>
								<Badge variant={isArchived ? "outline" : "default"}>
									{isArchived ? "Archived" : "Visible"}
								</Badge>
							</div>
							<div className="flex items-center justify-between">
								<Label className="text-xs text-muted-foreground">
									Payment Status
								</Label>
								<Badge
									variant={restaurant.payment_status ? "default" : "secondary"}
								>
									{restaurant.payment_status ? "Paid" : "Unpaid"}
								</Badge>
							</div>
						</>
					)}
					<div className="flex items-center justify-between">
						<Label className="text-xs text-muted-foreground">Activity</Label>
						<Badge variant={restaurant.active_status ? "default" : "secondary"}>
							{restaurant.active_status ? "Active" : "Inactive"}
						</Badge>
					</div>
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Webhook URL</Label>
						<p
							className="text-sm truncate font-mono"
							title={restaurant.webhook_url || "None"}
						>
							{restaurant.webhook_url || "Not configured"}
						</p>
					</div>
					<div className="space-y-1 pt-2">
						<Label className="text-xs text-muted-foreground">Created At</Label>
						<p className="text-xs">
							{format(new Date(restaurant.created_at), "PPPP p")}
						</p>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
