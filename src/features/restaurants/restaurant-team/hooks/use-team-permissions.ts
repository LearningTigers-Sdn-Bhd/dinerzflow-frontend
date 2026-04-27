import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export function useTeamPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			isSystemStaff: permissions.isSystemStaff,
			assignableRoles: permissions.assignableRoles,
			manageableRoles: permissions.manageableRoles,
			canAssignMember: permissions.assignableRoles.length > 0,
			canCreateMember: permissions.has("members:create"),
			canManageMember: permissions.canManageMember,
			canTransferOwnership: permissions.has("restaurant:transfer_ownership"),
		}),
		[permissions],
	);
}
