import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuth } from "@/components/provider/auth-provider";
import {
	getRestaurantPermissionEntry,
	hasRestaurantPermission,
	hasSystemPermission,
	type PermissionKey,
	type Permissions,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import {
	emptyPermissions,
	type RestaurantPermissionRole,
} from "@/server/api/permissions/schema";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";

type UsePermissionsValue = {
	permissions: Permissions;
	hasSystemPermission: (permission: PermissionKey) => boolean;
	hasRestaurantPermission: (
		restaurantId: string,
		permission: PermissionKey,
	) => boolean;
	getRestaurantPermissions: (
		restaurantId: string,
	) => Permissions["restaurants"][string] | undefined;
};

type UseSystemPermissionsValue = {
	role: string | undefined;
	permissions: PermissionKey[];
	isSuperAdmin: boolean;
	isSystemAdmin: boolean;
	isMember: boolean;
	isSystemStaff: boolean;
	canCreateRestaurant: boolean;
	has: (permission: PermissionKey) => boolean;
};

export type RestaurantPermissionContextValue = {
	role: RestaurantPermissionRole | null;
	permissions: PermissionKey[];
	manageableRoles: RestaurantPermissionRole[];
	assignableRoles: RestaurantPermissionRole[];
	isSystemStaff: boolean;
	isRestaurantOwner: boolean;
	isRestaurantAdmin: boolean;
	isRestaurantMember: boolean;
	has: (permission: PermissionKey) => boolean;
	canManageMember: (targetMember: RestaurantMember) => boolean;
};

export function usePermissions(): UsePermissionsValue {
	const { data } = useSuspenseQuery(permissionsQueryOptions);
	const permissions = data ?? emptyPermissions;

	return useMemo(
		() => ({
			permissions,
			hasSystemPermission: (permission: PermissionKey) =>
				hasSystemPermission(permissions, permission),
			hasRestaurantPermission: (
				restaurantId: string,
				permission: PermissionKey,
			) => hasRestaurantPermission(permissions, restaurantId, permission),
			getRestaurantPermissions: (restaurantId: string) =>
				getRestaurantPermissionEntry(permissions, restaurantId),
		}),
		[permissions],
	);
}

export function useSystemPermissions(): UseSystemPermissionsValue {
	const { session } = useAuth();
	const { permissions, hasSystemPermission: hasPermission } = usePermissions();

	const role = session?.role;
	const isSuperAdmin = role === "super_admin";
	const isSystemAdmin = role === "admin";
	const isMember = role === "member";
	const isSystemStaff = isSuperAdmin || isSystemAdmin;

	return useMemo(
		() => ({
			role,
			permissions: permissions.system.permissions,
			isSuperAdmin,
			isSystemAdmin,
			isMember,
			isSystemStaff,
			canCreateRestaurant: hasPermission("restaurants:create"),
			canViewAllRestaurants: hasPermission("system:view_all_restaurants"),
			canManageSystemUsers: hasPermission("system:manage_users"),
			canGlobalForceDelete: hasPermission("system:purge"),
			has: hasPermission,
		}),
		[
			role,
			permissions.system.permissions,
			isSuperAdmin,
			isSystemAdmin,
			isMember,
			isSystemStaff,
			hasPermission,
		],
	);
}

export function useRestaurantPermissionContext(
	restaurantId: string,
): RestaurantPermissionContextValue {
	const { session } = useAuth();
	const { getRestaurantPermissions } = usePermissions();

	const entry = getRestaurantPermissions(restaurantId);
	const permissions = entry?.permissions ?? [];
	const manageableRoles = entry?.manageable_roles ?? [];
	const assignableRoles = entry?.assignable_roles ?? [];
	const role = entry?.role ?? null;
	const isSystemStaff =
		session?.role === "super_admin" || session?.role === "admin";

	return useMemo(() => {
		const has = (permission: PermissionKey) => permissions.includes(permission);

		return {
			role,
			permissions,
			manageableRoles,
			assignableRoles,
			isSystemStaff,
			isRestaurantOwner: role === "owner",
			isRestaurantAdmin: role === "admin",
			isRestaurantMember: role === "member",
			has,
			canManageMember: (targetMember: RestaurantMember) =>
				manageableRoles.includes(targetMember.role),
		};
	}, [assignableRoles, isSystemStaff, manageableRoles, permissions, role]);
}
