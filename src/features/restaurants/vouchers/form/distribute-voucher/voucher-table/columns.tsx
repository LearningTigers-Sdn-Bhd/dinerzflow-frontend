import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import type { Voucher } from "@/server/api/vouchers/schema";
import {
	getVoucherActiveStatusBadgeMeta,
	getVoucherNoStocksBadgeMeta,
	getVoucherRemainingBadgeMeta,
	getVoucherTotalBadgeMeta,
	getVoucherUnlimitedBadgeMeta,
} from "../../../lib/voucher-badges";

const voucherTypeLabels: Record<Voucher["voucher_type"], string> = {
	percentage: "Percentage (%)",
	fixed: "Fixed Amount",
	free_items: "Free Items",
};

export const voucherColumns: ColumnDef<Voucher>[] = [
	{
		accessorKey: "name",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span className="font-medium text-sm">{row.original.name}</span>
				<span className="font-mono text-muted-foreground text-xs">
					{row.original.code}
				</span>
			</div>
		),
	},
	{
		accessorKey: "voucher_type",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Type" />
		),
		cell: ({ row }) => (
			<span className="text-sm">
				{voucherTypeLabels[row.original.voucher_type] ?? "Unknown"}
			</span>
		),
	},
	{
		accessorKey: "value",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Value" />
		),
		cell: ({ row }) => {
			const { voucher_type, value } = row.original;
			if (voucher_type === "percentage")
				return <span className="text-sm">{value}%</span>;
			if (voucher_type === "fixed")
				return <span className="text-sm">RM{value}</span>;
			return <span className="text-muted-foreground text-xs italic">N/A</span>;
		},
	},
	{
		accessorKey: "count_limit",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Total" />
		),
		cell: ({ row }) => {
			const { is_limited, count_limit } = row.original;
			const totalBadge = getVoucherTotalBadgeMeta(is_limited, count_limit);
			return <Badge variant={totalBadge.variant}>{totalBadge.label}</Badge>;
		},
	},
	{
		accessorKey: "available_count",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Remaining" />
		),
		cell: ({ row }) => {
			const { is_limited, available_count, count_limit } = row.original;
			if (!is_limited) {
				const unlimitedBadge = getVoucherUnlimitedBadgeMeta();
				return (
					<Badge variant={unlimitedBadge.variant}>{unlimitedBadge.label}</Badge>
				);
			}

			if (
				available_count === null ||
				available_count === undefined ||
				available_count <= 0
			) {
				const noStocksBadge = getVoucherNoStocksBadgeMeta();
				return (
					<Badge variant={noStocksBadge.variant}>{noStocksBadge.label}</Badge>
				);
			}

			const remainingBadge = getVoucherRemainingBadgeMeta(
				available_count,
				count_limit,
			);
			return (
				<Badge variant={remainingBadge.variant}>{remainingBadge.label}</Badge>
			);
		},
	},
	{
		accessorKey: "lifecycle_state",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: ({ row }) => {
			const isActive = row.original.lifecycle_state === "active";
			const statusBadge = getVoucherActiveStatusBadgeMeta(isActive);
			return <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>;
		},
	},
];
