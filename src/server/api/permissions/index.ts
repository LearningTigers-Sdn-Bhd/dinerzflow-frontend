import { queryOptions } from "@tanstack/react-query";
import { getPermissionsFn } from "./functions";
import {
	emptyPermissions,
	type PermissionKey,
	type Permissions,
} from "./schema";

export const permissionsQueryKey = ["auth", "permissions"] as const;

export const permissionsQueryOptions = queryOptions({
	queryKey: permissionsQueryKey,
	queryFn: () => getPermissionsFn(),
	staleTime: 60_000,
});

export function getRestaurantPermissionEntry(
	permissions: Permissions | undefined,
	restaurantId: string,
) {
	return permissions?.restaurants[restaurantId];
}

export function hasSystemPermission(
	permissions: Permissions | undefined,
	permission: PermissionKey,
) {
	return permissions?.system.permissions.includes(permission) ?? false;
}

export function hasRestaurantPermission(
	permissions: Permissions | undefined,
	restaurantId: string,
	permission: PermissionKey,
) {
	return (
		getRestaurantPermissionEntry(
			permissions,
			restaurantId,
		)?.permissions.includes(permission) ?? false
	);
}

/** Restaurants where this account may use the till. */
export function posRestaurantIds(permissions: Permissions | undefined) {
	return Object.entries(permissions?.restaurants ?? {})
		.filter(([, entry]) => entry.permissions.includes("pos:operate"))
		.map(([id]) => id);
}

/** Staff who only serve start at the till, not at the admin dashboard. */
export function startsAtTill(permissions: Permissions) {
	const entries = Object.values(permissions.restaurants);
	return (
		permissions.system.permissions.length === 0 &&
		entries.every((entry) => entry.role === "member") &&
		posRestaurantIds(permissions).length > 0
	);
}

export type { PermissionKey, Permissions };
export { emptyPermissions };
