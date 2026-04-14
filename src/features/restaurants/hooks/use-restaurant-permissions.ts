import { useCallback, useMemo } from "react";
import { useUserPermissions } from "@/hooks/use-user-permissions";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";

export function useRestaurantPermissions(restaurant: Restaurant) {
	const { isSuperAdmin, isSystemAdmin } = useUserPermissions();
	const role = restaurant.current_user_role;

	const canManageMember = useCallback(
		(targetMember: RestaurantMember) => {
			const isSystemStaff = isSuperAdmin || isSystemAdmin;
			const isRestaurantOwner = role === "restaurant_owner";
			const isRestaurantAdmin = role === "restaurant_admin";

			if (isSystemStaff) return true;
			if (isRestaurantOwner) return true;

			// Per requirement: restaurant admin can only manage members, not other admins or owners
			if (isRestaurantAdmin) {
				return targetMember.role !== "owner" && targetMember.role !== "admin";
			}

			return false;
		},
		[isSuperAdmin, isSystemAdmin, role],
	);

	return useMemo(() => {
		// System-level roles bypass restaurant-level role checks entirely
		const isSystemStaff = isSuperAdmin || isSystemAdmin;
		const isRestaurantOwner = role === "restaurant_owner";
		const isRestaurantAdmin = role === "restaurant_admin";
		const isRestaurantMember = role === "restaurant_member";

		// Per requirement: only super_admin/admin can edit or archive a restaurant
		const canEditRestaurant = isSystemStaff;
		const canArchiveRestaurant = isSystemStaff;

		const canAssignMember =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canCreateMember =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;

		// Voucher permissions mirror backend VoucherPolicy.
		// organizer is intentionally excluded — the backend grants it no extra access over member.
		// When organizer is activated on the backend, add isOrganizer back here.
		const canViewVouchers =
			isSystemStaff ||
			isRestaurantOwner ||
			isRestaurantAdmin ||
			isRestaurantMember;
		const canCreateVouchers =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canResendVoucherBatches =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canEditVouchers =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canArchiveVouchers = isSystemStaff || isRestaurantOwner;
		const canForceDeleteVouchers = isSystemStaff;
		const canRedeemVouchers = canViewVouchers;

		// Customer permissions (matching VoucherPolicy pattern)
		const canViewCustomers =
			isSystemStaff ||
			isRestaurantOwner ||
			isRestaurantAdmin ||
			isRestaurantMember;
		const canCreateCustomers =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canEditCustomers =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canArchiveCustomers = isSystemStaff || isRestaurantOwner;
		const canForceDeleteCustomers = isSystemStaff;

		// Table Planning Permissions
		const canManageSections =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canDeleteSection = isSystemStaff || isRestaurantOwner;
		const canManageTables =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canViewFloorMap =
			isSystemStaff ||
			isRestaurantOwner ||
			isRestaurantAdmin ||
			isRestaurantMember;

		// Reservation Permissions
		const canViewReservations =
			isSystemStaff ||
			isRestaurantOwner ||
			isRestaurantAdmin ||
			isRestaurantMember;
		const canCreateReservations =
			isSystemStaff ||
			isRestaurantOwner ||
			isRestaurantAdmin ||
			isRestaurantMember;
		const canUpdateReservations =
			isSystemStaff ||
			isRestaurantOwner ||
			isRestaurantAdmin ||
			isRestaurantMember;
		const canCancelReservation =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canConfigureReservations =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;

		const canViewWebhooks =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;

		const canManageOutboundWebhooks =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;

		const canViewVoucherEndpoints = isSystemStaff || isRestaurantOwner;

		// Recommendation Permissions
		const canViewRecommendations =
			isSystemStaff ||
			isRestaurantOwner ||
			isRestaurantAdmin ||
			isRestaurantMember;
		const canCreateRecommendations =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canEditRecommendations =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;
		const canDeleteRecommendations =
			isSystemStaff || isRestaurantOwner || isRestaurantAdmin;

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
			canResendVoucherBatches,
			canEditVouchers,
			canArchiveVouchers,
			canForceDeleteVouchers,
			canRedeemVouchers,
			canViewCustomers,
			canCreateCustomers,
			canEditCustomers,
			canArchiveCustomers,
			canForceDeleteCustomers,
			canManageSections,
			canDeleteSection,
			canManageTables,
			canViewFloorMap,
			canViewReservations,
			canCreateReservations,
			canUpdateReservations,
			canCancelReservation,
			canConfigureReservations,
			canViewWebhooks,
			canManageOutboundWebhooks,
			canViewVoucherEndpoints,
			canViewRecommendations,
			canCreateRecommendations,
			canEditRecommendations,
			canDeleteRecommendations,
		};
	}, [isSuperAdmin, isSystemAdmin, role, canManageMember]);
}
