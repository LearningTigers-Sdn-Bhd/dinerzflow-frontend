import type { ColumnDef } from "@tanstack/react-table";
import { ChevronDown, ChevronRight } from "lucide-react";
import {
	DataTableColumnHeader,
	DataTableTimestampCell,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";
import {
	VoucherBatchActionButton,
	type VoucherBatchActionHandlers,
} from "./action-button";

export const getVoucherBatchColumns = (
	permissions: { canResendVoucherBatches: boolean },
	actions: VoucherBatchActionHandlers,
): ColumnDef<VoucherBatch>[] => [
	{
		id: "expander",
		header: () => null,
		cell: ({ row }) => {
			return (
				<Button
					variant="ghost"
					size="icon"
					className="h-8 w-8"
					onClick={(e) => {
						e.stopPropagation();
						row.toggleExpanded();
					}}
				>
					{row.getIsExpanded() ? (
						<ChevronDown className="h-4 w-4" />
					) : (
						<ChevronRight className="h-4 w-4" />
					)}
				</Button>
			);
		},
	},
	{
		accessorKey: "public_id",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Public ID" />
		),
		cell: ({ row }) => (
			<span className="font-mono text-xs">{row.original.public_id}</span>
		),
	},
	{
		accessorKey: "voucher_codes",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Voucher Code" />
		),
		cell: ({ row }) => (
			<div className="flex flex-wrap gap-1">
				{row.original.voucher_codes.map((code) => (
					<Badge key={code} variant="outline" className="font-mono text-xs">
						{code}
					</Badge>
				))}
			</div>
		),
	},
	{
		accessorKey: "event_message",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Event Message" />
		),
		cell: ({ row }) => (
			<span className="max-w-[200px] truncate text-sm">
				{row.original.event_message}
			</span>
		),
	},
	{
		accessorKey: "customer_count",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Customers" />
		),
		cell: ({ row }) => (
			<Badge variant="secondary">
				{row.original.customer_count} Recipients
			</Badge>
		),
	},
	{
		accessorKey: "created_at",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Created At" />
		),
		cell: ({ row }) => (
			<DataTableTimestampCell value={row.original.created_at} />
		),
	},
	{
		id: "actions",
		cell: ({ row }) => (
			<VoucherBatchActionButton
				batch={row.original}
				permissions={permissions}
				actions={actions}
			/>
		),
		meta: { sticky: "right" },
	},
];
