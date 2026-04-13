import type { DataTableConfig } from "@/components/data-table";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";

export const voucherBatchesTableConfig: Partial<DataTableConfig<VoucherBatch>> =
	{
		search: {
			columnId: "event_message",
			placeholder: "Search by message or ID...",
		},
		empty: {
			title: "No voucher batches found",
			description: "Sent vouchers will appear here.",
		},
	};
