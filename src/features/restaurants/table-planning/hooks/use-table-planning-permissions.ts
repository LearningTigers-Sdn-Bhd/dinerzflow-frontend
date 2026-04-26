import { useMemo } from "react";
import {
	type RestaurantPermissionContextValue,
	useRestaurantPermissionContext,
} from "@/hooks/use-permissions";

export type TablePlanningPermissions = ReturnType<
	typeof useTablePlanningPermissions
>;

export function useTablePlanningPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canManageSections:
				permissions.has("sections:create") ||
				permissions.has("sections:update"),
			canDeleteSection: permissions.has("sections:delete"),
			canManageTables:
				permissions.has("tables:create") || permissions.has("tables:update"),
			canViewFloorMap:
				permissions.has("sections:view") || permissions.has("tables:view"),
		}),
		[permissions],
	);
}

export type TablePlanningPermissionContext = RestaurantPermissionContextValue;
