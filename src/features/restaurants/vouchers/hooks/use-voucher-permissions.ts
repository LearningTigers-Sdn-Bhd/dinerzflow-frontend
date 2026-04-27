import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";

export function useVoucherPermissions(restaurantId: string) {
	const permissions = useRestaurantPermissionContext(restaurantId);

	return useMemo(
		() => ({
			canViewVouchers: permissions.has("vouchers:view"),
			canCreateVouchers: permissions.has("vouchers:create"),
			canDistributeVouchers: permissions.has("vouchers:distribute"),
			canResendVoucherBatches: permissions.has("voucher_batches:resend"),
			canEditVouchers: permissions.has("vouchers:update"),
			canArchiveVouchers: permissions.has("vouchers:archive"),
			canForceDeleteVouchers: permissions.has("vouchers:purge"),
			canRedeemVouchers: permissions.has("vouchers:redeem"),
		}),
		[permissions],
	);
}
