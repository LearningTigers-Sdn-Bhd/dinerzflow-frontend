import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export function usePosPermissions(restaurantId: string) {
	const { has } = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canView: has("pos_integration:view"),
			canUpdate: has("pos_integration:update"),
			canSync: has("pos_integration:sync"),
			canUnsync: has("pos_integration:unsync"),
		}),
		[has],
	);
}
