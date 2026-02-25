import type { PremiseMember } from "@/server/api/premise-team/schema";
import type { Premise } from "@/server/api/premises/schema";

export function usePremisePermissions(premise: Premise) {
	const role = premise.current_user_role;

	const isSystemStaff = role === "super_admin" || role === "admin";
	const isPremiseOwner = role === "premise_owner";
	const isPremiseAdmin = role === "premise_admin";
	const isPremiseMember = role === "premise_member";

	// Higher roles have all permissions of lower roles
	const canEditPremise = isSystemStaff; // Per requirement: only super_admin/admin can edit overview
	const canArchivePremise = isSystemStaff;

	const canAssignMember = isSystemStaff; // Per requirement: only super_admin/admin can assign
	const canCreateMember = isSystemStaff || isPremiseOwner; // Per requirement: system staff + owner

	const canManageMember = (targetMember: PremiseMember) => {
		if (isSystemStaff) return true;
		if (isPremiseOwner) return true;

		// Per requirement: admin can edit role up to admin
		if (isPremiseAdmin) {
			return targetMember.role !== "owner" && targetMember.role !== "admin";
		}

		return false;
	};

	return {
		role,
		isSystemStaff,
		isPremiseOwner,
		isPremiseAdmin,
		isPremiseMember,
		canEditPremise,
		canArchivePremise,
		canAssignMember,
		canCreateMember,
		canManageMember,
	};
}
