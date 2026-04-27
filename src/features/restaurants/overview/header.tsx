import { Building2, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useOverviewContext } from "./overview-context";

export function OverviewHeader({ restaurant }: { restaurant: Restaurant }) {
	const {
		openEditModal,
		permissions: { canEditRestaurant },
	} = useOverviewContext();

	return (
		<Heading
			title={restaurant.name}
			description="Overview of your business location details and configuration."
			icon={Building2}
			badge={
				<Badge
					variant={
						restaurant.lifecycle_state === "active" ? "default" : "secondary"
					}
				>
					{restaurant.lifecycle_state === "active" ? "Active" : "Paused"}
				</Badge>
			}
		>
			{canEditRestaurant && (
				<Button
					onClick={() => openEditModal(restaurant)}
					variant="headerOutline"
					size="sm"
				>
					<Edit className="mr-2 h-4 w-4" />
					Edit Restaurant
				</Button>
			)}
		</Heading>
	);
}
