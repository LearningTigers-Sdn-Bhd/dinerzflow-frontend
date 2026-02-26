import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useUserPermissions } from "@/hooks/use-user-permissions";
import { useRestaurantsMutations } from "./hooks/use-mutations";

export function RestaurantsHeader() {
	const { openCreateModal } = useRestaurantsMutations();
	const { isSystemStaff } = useUserPermissions();

	return (
		<Heading
			title="Restaurants"
			description="Manage your business locations and their operational status."
			icon={Building2}
		>
			<div className="flex w-full items-center gap-2 md:w-auto">
				{isSystemStaff && (
					<Button onClick={openCreateModal} className="w-full md:w-auto">
						<Plus className="mr-2 h-4 w-4" />
						New Restaurant
					</Button>
				)}
			</div>
		</Heading>
	);
}
