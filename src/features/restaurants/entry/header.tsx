import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useRestaurantsActions } from "./restaurants-actions-context";

export function RestaurantsHeader() {
	const {
		openCreateModal,
		permissions: { isSystemStaff },
	} = useRestaurantsActions();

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
