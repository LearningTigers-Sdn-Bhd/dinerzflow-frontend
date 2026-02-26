import { useUserPermissions } from "@/hooks/use-user-permissions";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";

export function useRestaurantPermissions(restaurant: Restaurant) {
	const { isOrganizer } = useUserPermissions();
	const role = restaurant.current_user_role;

	const isSystemStaff = role === "super_admin" || role === "admin";
	const isRestaurantOwner = role === "restaurant_owner";
	const isRestaurantAdmin = role === "restaurant_admin";
	const isRestaurantMember = role === "restaurant_member";

	// Higher roles have all permissions of lower roles
	const canEditRestaurant = isSystemStaff; // Per requirement: only super_admin/admin can edit overview
	const canArchiveRestaurant = isSystemStaff;

	const canAssignMember = isSystemStaff; // Per requirement: only super_admin/admin can assign
	const canCreateMember = isSystemStaff || isRestaurantOwner; // Per requirement: system staff + owner

	const canViewVouchers =
		isSystemStaff ||
		isOrganizer ||
		isRestaurantOwner ||
		isRestaurantAdmin ||
		isRestaurantMember;
	const canCreateVouchers =
		isSystemStaff || isOrganizer || isRestaurantOwner || isRestaurantAdmin;
	const canEditVouchers =
		isSystemStaff || isOrganizer || isRestaurantOwner || isRestaurantAdmin;
	const canArchiveVouchers = isSystemStaff || isOrganizer || isRestaurantOwner;
	const canForceDeleteVouchers = isSystemStaff;

	const canManageMember = (targetMember: RestaurantMember) => {
		if (isSystemStaff) return true;
		if (isRestaurantOwner) return true;

		// Per requirement: admin can edit role up to admin
		if (isRestaurantAdmin) {
			return targetMember.role !== "owner" && targetMember.role !== "admin";
		}

		return false;
	};

	return {
		role,
		isSystemStaff,
		isRestaurantOwner,
		isRestaurantAdmin,
		isRestaurantMember,
		canEditRestaurant,
		canArchiveRestaurant,
		canAssignMember,
		canCreateMember,
		canManageMember,
		canViewVouchers,
		canCreateVouchers,
		canEditVouchers,
		canArchiveVouchers,
		canForceDeleteVouchers,
	};
}
