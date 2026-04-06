import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import {
	DataTableColumnHeader,
	DataTableTimestampCell,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Voucher } from "@/server/api/vouchers/schema";
import {
	getVoucherActiveStatusBadgeMeta,
	getVoucherNoStocksBadgeMeta,
	getVoucherRemainingBadgeMeta,
	getVoucherTotalBadgeMeta,
	getVoucherUnlimitedBadgeMeta,
	getVoucherVisibilityBadgeMeta,
} from "../lib/voucher-badges";
import { type VoucherActionHandlers, VoucherActionMenu } from "./action-menu";

const voucherTypeLabels: Record<Voucher["voucher_type"], string> = {
	percentage: "Percentage (%)",
	fixed: "Fixed Amount",
	free_items: "Free Items",
};

export const getVoucherColumns = (
	permissions: {
		canEditVouchers: boolean;
		canArchiveVouchers: boolean;
		canForceDeleteVouchers: boolean;
	},
	actions: VoucherActionHandlers,
): ColumnDef<Voucher>[] => {
	const columns: ColumnDef<Voucher>[] = [
		{
			accessorKey: "name",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Name" />
			),
			cell: ({ row }) => (
				<div className="flex items-center gap-2">
					<Button
						variant="ghost"
						size="icon"
						className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-foreground"
						onClick={() => actions.onPreview(row.original)}
					>
						<Eye className="h-4 w-4" />
						<span className="sr-only">Preview</span>
					</Button>
					<div className="flex flex-col">
						<span className="font-medium text-sm">{row.original.name}</span>
						<span className="text-xs text-muted-foreground font-mono">
							{row.original.code}
						</span>
					</div>
				</div>
			),
		},
		{
			accessorKey: "voucher_type",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Type" />
			),
			cell: ({ row }) => {
				const type = row.getValue("voucher_type") as Voucher["voucher_type"];
				return (
					<span className="text-sm">
						{voucherTypeLabels[type] ?? "Unknown"}
					</span>
				);
			},
		},
		{
			accessorKey: "value",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Value" />
			),
			cell: ({ row }) => {
				const type = row.original.voucher_type;
				const value = row.original.value;

				if (type === "percentage")
					return <span className="text-sm">{value}%</span>;
				if (type === "fixed") return <span className="text-sm">RM{value}</span>;
				return (
					<span className="text-muted-foreground italic text-xs">N/A</span>
				);
			},
		},
		{
			accessorKey: "is_public",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="For Public" />
			),
			cell: ({ row }) => {
				return (
					<div className="flex justify-center pr-6">
						<Checkbox
							checked={row.original.is_public}
							onCheckedChange={() => actions.onTogglePublic(row.original)}
							disabled={!permissions.canEditVouchers}
							aria-label={`Toggle public visibility for ${row.original.name}`}
						/>
					</div>
				);
			},
		},
	];

	if (permissions.canArchiveVouchers) {
		columns.push({
			accessorKey: "status",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Visibility" />
			),
			cell: ({ row }) => {
				const isArchived = row.original.deleted_at !== null;
				const visibilityBadge = getVoucherVisibilityBadgeMeta(isArchived);
				return (
					<Badge variant={visibilityBadge.variant}>
						{visibilityBadge.label}
					</Badge>
				);
			},
		});
	}

	columns.push(
		{
			accessorKey: "active_status",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Voucher Status" />
			),
			cell: ({ row }) => {
				const isActive = row.getValue("active_status") as boolean;
				const activeStatusBadge = getVoucherActiveStatusBadgeMeta(isActive);
				return (
					<Badge variant={activeStatusBadge.variant}>
						{activeStatusBadge.label}
					</Badge>
				);
			},
		},
		{
			accessorKey: "usage",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Total Vouchers" />
			),
			cell: ({ row }) => {
				const isLimited = row.original.is_limited;
				const limit = row.original.count_limit;
				const totalBadge = getVoucherTotalBadgeMeta(isLimited, limit);
				return <Badge variant={totalBadge.variant}>{totalBadge.label}</Badge>;
			},
		},
		{
			accessorKey: "available_count",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Remaining" />
			),
			cell: ({ row }) => {
				const isLimited = row.original.is_limited;
				const available = row.original.available_count;
				const countLimit = row.original.count_limit;
				if (!isLimited) {
					const unlimitedBadge = getVoucherUnlimitedBadgeMeta();
					return (
						<Badge variant={unlimitedBadge.variant}>
							{unlimitedBadge.label}
						</Badge>
					);
				}
				if (available === null || available === undefined || available <= 0) {
					const noStocksBadge = getVoucherNoStocksBadgeMeta();
					return (
						<Badge variant={noStocksBadge.variant}>{noStocksBadge.label}</Badge>
					);
				}
				const remainingBadge = getVoucherRemainingBadgeMeta(
					available,
					countLimit,
				);
				return (
					<Badge variant={remainingBadge.variant}>{remainingBadge.label}</Badge>
				);
			},
		},
		{
			accessorKey: "valid_from",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Start From" />
			),
			cell: ({ row }) => {
				const validFrom = row.getValue("valid_from") as string | null;
				const fallbackCreatedAt = row.original.created_at;
				return (
					<DataTableTimestampCell value={validFrom ?? fallbackCreatedAt} />
				);
			},
		},
		{
			accessorKey: "valid_until",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Finish Until" />
			),
			cell: ({ row }) => {
				const date = row.getValue("valid_until") as string | null;
				if (!date) {
					return <Badge variant="info">Forever</Badge>;
				}
				return <DataTableTimestampCell value={date} />;
			},
		},
		{
			id: "actions",
			cell: ({ row }) => (
				<VoucherActionMenu
					voucher={row.original}
					permissions={permissions}
					actions={actions}
				/>
			),
			meta: { sticky: "right" },
		},
	);

	return columns;
};
