import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export function useOverviewPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canEditRestaurant: permissions.has("restaurant:update"),
			canArchiveRestaurant: permissions.has("restaurant:archive"),
			canViewWebhookIntegrations: permissions.has("webhook_integrations:view"),
			canViewFeatureToggles: permissions.has("feature_toggles:view"),
			canManageFeatureToggles: permissions.has("feature_toggles:manage"),
			canViewCustomLabels: permissions.has("custom_labels:view"),
			canManageCustomLabels: permissions.has("custom_labels:manage"),
		}),
		[permissions],
	);
}
