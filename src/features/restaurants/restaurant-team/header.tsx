import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants/queries";
import { useRestaurantTeamMutations } from "./hooks/use-mutations";

const routeApi = getRouteApi("/_authenticated/restaurants/$publicId/team");

export function RestaurantTeamHeader() {
	const { publicId } = routeApi.useParams();
	const { openAddModal, openCreateMemberModal } =
		useRestaurantTeamMutations(publicId);
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const { canAssignMember, canCreateMember } = useRestaurantPermissions(
		restaurantData.data,
	);

	return (
		<Heading
			title="Team Management"
			description="Manage your team members and their roles for this business location."
			icon={Users}
		>
			<div className="flex w-full flex-col-reverse items-center gap-2 md:w-auto md:flex-row">
				{canCreateMember && (
					<Button
						onClick={openCreateMemberModal}
						variant="outline"
						size="sm"
						className="w-full md:w-auto"
					>
						<Plus className="mr-2 h-4 w-4" />
						Create Member
					</Button>
				)}
				{canAssignMember && (
					<Button onClick={openAddModal} size="sm" className="w-full md:w-auto">
						<Plus className="mr-2 h-4 w-4" />
						Assign Member
					</Button>
				)}
			</div>
		</Heading>
	);
}
