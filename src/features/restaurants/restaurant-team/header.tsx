import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useRestaurantTeamContext } from "./restaurant-team-context";

export function RestaurantTeamHeader() {
	const {
		openAddModal,
		openCreateMemberModal,
		permissions: { canAssignMember, canCreateMember },
	} = useRestaurantTeamContext();

	return (
		<Heading
			title="Team Management"
			description="Manage your team members and their roles for this business location."
			icon={Users}
			actionsClassName="flex-col-reverse md:flex-row"
		>
			{canCreateMember && (
				<Button
					onClick={openCreateMemberModal}
					variant="headerOutline"
					size="sm"
				>
					<Plus className="mr-2 h-4 w-4" />
					Create Member
				</Button>
			)}
			{canAssignMember && (
				<Button onClick={openAddModal} variant="headerPrimary" size="sm">
					<Plus className="mr-2 h-4 w-4" />
					Assign Member
				</Button>
			)}
		</Heading>
	);
}
