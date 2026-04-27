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

export type { PermissionKey, Permissions };
export { emptyPermissions };
