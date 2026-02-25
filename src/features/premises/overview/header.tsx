import { Building2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { usePremisePermissions } from "@/features/premises/hooks/use-premise-permissions";
import type { Premise } from "@/server/api/premises/schema";
import { usePremisesMutations } from "../entry/hooks/use-mutations";

export function OverviewHeader({ premise }: { premise: Premise }) {
	const { openEditModal } = usePremisesMutations();
	const { canEditPremise } = usePremisePermissions(premise);

	return (
		<Heading
			title={premise.name}
			description="Overview of your business location details and configuration."
			icon={Building2}
		>
			<div className="flex w-full items-center gap-2 md:w-auto">
				{canEditPremise && (
					<Button
						onClick={() => openEditModal(premise)}
						variant="outline"
						size="sm"
					>
						<Edit className="mr-2 h-4 w-4" />
						Edit Premise
					</Button>
				)}
			</div>
		</Heading>
	);
}
