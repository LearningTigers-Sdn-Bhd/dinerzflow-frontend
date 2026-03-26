import { Building2, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useOverviewContext } from "./overview-context";

export function OverviewHeader({ restaurant }: { restaurant: Restaurant }) {
	const {
		openEditModal,
		permissions: { canEditRestaurant },
	} = useOverviewContext();

	return (
		<div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
			<div className="flex items-center gap-4">
				<div className="flex size-12 items-center justify-center rounded-xl border border-border bg-card">
					<Building2 className="size-6 text-primary" />
				</div>
				<div className="grid gap-1">
					<div className="flex items-center gap-2">
						<h1 className="text-2xl font-bold tracking-tight">
							{restaurant.name}
						</h1>
						<Badge variant={restaurant.active_status ? "default" : "secondary"}>
							{restaurant.active_status ? "Active" : "Paused"}
						</Badge>
					</div>
					<p className="text-sm text-muted-foreground">
						Overview of your business location details and configuration.
					</p>
				</div>
			</div>
			<div className="flex items-center gap-2">
				{canEditRestaurant && (
					<Button
						onClick={() => openEditModal(restaurant)}
						variant="outline"
						size="sm"
					>
						<Edit className="mr-2 h-4 w-4" />
						Edit Restaurant
					</Button>
				)}
			</div>
		</div>
	);
}
