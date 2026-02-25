import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { usePremisePermissions } from "@/features/premises/hooks/use-premise-permissions";
import { premiseQueryOptions } from "@/server/api/premises/queries";
import { usePremiseTeamMutations } from "./hooks/use-mutations";

const routeApi = getRouteApi("/_authenticated/premises/$publicId/team");

export function PremiseTeamHeader() {
	const { publicId } = routeApi.useParams();
	const { openAddModal, openCreateMemberModal } =
		usePremiseTeamMutations(publicId);
	const { data: premiseData } = useSuspenseQuery(premiseQueryOptions(publicId));
	const { canAssignMember, canCreateMember } = usePremisePermissions(
		premiseData.data,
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
