import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";

export function RestaurantTeamHeader({
	canAssignMember,
	canCreateMember,
	onAssignMember,
	onCreateMember,
}: {
	canAssignMember: boolean;
	canCreateMember: boolean;
	onAssignMember: () => void;
	onCreateMember: () => void;
}) {
	return (
		<Heading
			title="Team Management"
			description="Manage your team members and their roles for this business location."
			icon={Users}
		>
			<div className="flex w-full flex-col-reverse items-center gap-2 md:w-auto md:flex-row">
				{canCreateMember && (
					<Button
						onClick={onCreateMember}
						variant="outline"
						size="sm"
						className="w-full md:w-auto"
					>
						<Plus className="mr-2 h-4 w-4" />
						Create Member
					</Button>
				)}
				{canAssignMember && (
					<Button
						onClick={onAssignMember}
						size="sm"
						className="w-full md:w-auto"
					>
						<Plus className="mr-2 h-4 w-4" />
						Assign Member
					</Button>
				)}
			</div>
		</Heading>
	);
}
