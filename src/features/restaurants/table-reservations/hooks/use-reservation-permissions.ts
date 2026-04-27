import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export type ReservationPermissions = ReturnType<
	typeof useReservationPermissions
>;

export function useReservationPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canManageSections:
				permissions.has("sections:create") ||
				permissions.has("sections:update"),
			canManageTables:
				permissions.has("tables:create") || permissions.has("tables:update"),
			canViewReservations: permissions.has("reservations:view"),
			canCreateReservations: permissions.has("reservations:create"),
			canUpdateReservations: permissions.has("reservations:update"),
			canCancelReservation: permissions.has("reservations:cancel"),
			canConfigureReservations: permissions.has("reservations:configure"),
		}),
		[permissions],
	);
}
