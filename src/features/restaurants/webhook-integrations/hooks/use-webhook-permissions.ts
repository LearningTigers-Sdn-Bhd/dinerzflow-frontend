import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export function useWebhookPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canViewWebhookIntegrations: permissions.has("webhook_integrations:view"),
			canUpdateWebhookIntegrations: permissions.has(
				"webhook_integrations:update",
			),
		}),
		[permissions],
	);
}
