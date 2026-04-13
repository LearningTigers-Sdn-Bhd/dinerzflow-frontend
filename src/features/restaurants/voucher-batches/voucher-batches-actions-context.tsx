import { createFeatureContext } from "@/lib/create-feature-context";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";

export type VoucherBatchesPermissions = {
	canResendVoucherBatches: boolean;
};

export type VoucherBatchesActionsContextValue = {
	openResendConfirm: (batch: VoucherBatch) => void;
	openBulkResendConfirm: (ids: string[], onSuccess?: () => void) => void;
	openRecipientsModal: (batch: VoucherBatch) => void;
	permissions: VoucherBatchesPermissions;
};

export const [useVoucherBatchesActions, VoucherBatchesActionsProvider] =
	createFeatureContext<VoucherBatchesActionsContextValue>(
		"VoucherBatchesActions",
	);
