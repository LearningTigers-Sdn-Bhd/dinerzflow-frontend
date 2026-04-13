import { Send } from "lucide-react";
import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";
import { voucherBatchesTableConfig } from "../data/control";

type UseVoucherBatchesTableConfigParams = {
	openBulkResendConfirm: (ids: string[], onSuccess?: () => void) => void;
	canResendVoucherBatches: boolean;
	renderSubComponent: DataTableConfig<VoucherBatch>["renderSubComponent"];
};

export function useVoucherBatchesTableConfig({
	openBulkResendConfirm,
	canResendVoucherBatches,
	renderSubComponent,
}: UseVoucherBatchesTableConfigParams) {
	return useMemo<DataTableConfig<VoucherBatch>>(
		() => ({
			...voucherBatchesTableConfig,
			renderSubComponent,
			bulkActions: canResendVoucherBatches
				? [
						{
							id: "bulk-resend",
							label: "Resend Selected",
							icon: Send,
							onClick: ({ table, selectedIds }) =>
								openBulkResendConfirm(selectedIds, () => {
									table.resetRowSelection();
								}),
						},
					]
				: [],
		}),
		[openBulkResendConfirm, canResendVoucherBatches, renderSubComponent],
	);
}
