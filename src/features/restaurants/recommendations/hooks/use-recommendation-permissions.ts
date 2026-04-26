import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export function useRecommendationPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canViewRecommendations: permissions.has("recommendations:view"),
			canCreateRecommendations: permissions.has("recommendations:create"),
			canEditRecommendations: permissions.has("recommendations:update"),
			canDeleteRecommendations: permissions.has("recommendations:delete"),
			canReorderRecommendations: permissions.has("recommendations:reorder"),
		}),
		[permissions],
	);
}
