import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export function useCustomerPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canViewCustomers: permissions.has("customers:view"),
			canCreateCustomers: permissions.has("customers:create"),
			canEditCustomers: permissions.has("customers:update"),
			canArchiveCustomers: permissions.has("customers:archive"),
			canForceDeleteCustomers: permissions.has("customers:purge"),
			hasPosIntegration: permissions.has("feature:pos_system_integration"),
		}),
		[permissions],
	);
}
