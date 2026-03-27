import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import type { Voucher } from "@/server/api/vouchers/schema";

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
				<span className="text-xs text-muted-foreground font-mono">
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
			return <span className="text-muted-foreground italic text-xs">N/A</span>;
		},
	},
	{
		accessorKey: "count_limit",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Total" />
		),
		cell: ({ row }) => {
			const { is_limited, count_limit, distributed_count } = row.original;
			if (!is_limited || count_limit === null)
				return (
					<span className="text-muted-foreground italic text-xs">
						Unlimited
					</span>
				);
			return (
				<span className="text-sm font-mono">
					{distributed_count}/{count_limit}
				</span>
			);
		},
	},
	{
		id: "available_count",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Remaining" />
		),
		cell: ({ row }) => {
			const { is_limited, available_count } = row.original;
			if (!is_limited || available_count === null)
				return (
					<span className="text-muted-foreground italic text-xs">
						Unlimited
					</span>
				);
			if (available_count === 0)
				return <Badge variant="destructive">Full</Badge>;
			return (
				<Badge variant="secondary" className="font-mono">
					{available_count} left
				</Badge>
			);
		},
	},
	{
		accessorKey: "active_status",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: ({ row }) => {
			const isActive = row.original.active_status;
			return (
				<Badge variant={isActive ? "default" : "secondary"}>
					{isActive ? "Running" : "Closed"}
				</Badge>
			);
		},
	},
];
