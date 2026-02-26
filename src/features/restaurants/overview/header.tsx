import { Building2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useRestaurantsMutations } from "../entry/hooks/use-mutations";

export function OverviewHeader({ restaurant }: { restaurant: Restaurant }) {
	const { openEditModal } = useRestaurantsMutations();
	const { canEditRestaurant } = useRestaurantPermissions(restaurant);

	return (
		<Heading
			title={restaurant.name}
			description="Overview of your business location details and configuration."
			icon={Building2}
		>
			<div className="flex w-full items-center gap-2 md:w-auto">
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
		</Heading>
	);
}
