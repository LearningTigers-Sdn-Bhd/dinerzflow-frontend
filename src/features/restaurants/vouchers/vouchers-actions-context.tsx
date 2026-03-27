import { createFeatureContext } from "@/lib/create-feature-context";
import type { Voucher } from "@/server/api/vouchers/schema";

export type VouchersPermissions = {
	canCreateVouchers: boolean;
	canEditVouchers: boolean;
	canArchiveVouchers: boolean;
	canForceDeleteVouchers: boolean;
	canRedeemVouchers: boolean;
	canViewVoucherEndpoints: boolean;
};

export type VouchersActionsContextValue = {
	openCreateModal: () => void;
	openEditModal: (voucher: Voucher) => void;
	openArchiveConfirm: (voucher: Voucher) => void;
	openRestoreConfirm: (voucher: Voucher) => void;
	openForceDeleteConfirm: (voucher: Voucher) => void;
	openTogglePublicConfirm: (voucher: Voucher) => void;
	openPreviewModal: (voucher: Voucher) => void;
	openDistributeToAllConfirm: (voucher: Voucher) => void;
	openDistributeAllToAllConfirm: () => void;
	openDistributeModal: () => void;
	openScanModal: () => void;
	openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkRestoreConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkForceDeleteConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkTogglePublicConfirm: (
		ids: string[],
		isPublic: boolean,
		onSuccess?: () => void,
	) => void;
	permissions: VouchersPermissions;
};

export const [useVouchersActions, VouchersActionsProvider] =
	createFeatureContext<VouchersActionsContextValue>("VouchersActions");
