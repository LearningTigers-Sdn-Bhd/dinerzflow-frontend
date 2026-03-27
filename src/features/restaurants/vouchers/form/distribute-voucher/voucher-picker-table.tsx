import { useQuery } from "@tanstack/react-query";
import type {
	ColumnDef,
	OnChangeFn,
	RowSelectionState,
} from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import {
	DataTableColumnHeader,
	DataTableEmpty,
	DataTableLayout,
	DataTableProvider,
	DataTableSkeleton,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { useVouchersPickerSearch } from "@/features/restaurants/vouchers/hooks/use-vouchers-picker-search";
import { vouchersListQueryOptions } from "@/server/api/vouchers";
import type { Voucher } from "@/server/api/vouchers/schema";

const voucherTypeLabels: Record<string, string> = {
	percentage: "Percentage (%)",
	fixed: "Fixed Amount",
	free_items: "Free Items",
};

const voucherColumns: ColumnDef<Voucher>[] = [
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
				{voucherTypeLabels[row.original.voucher_type]}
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

interface VoucherPickerTableProps {
	restaurantId: string;
	selectedIds: Map<string, Voucher>;
	onSelectionChange: (updated: Map<string, Voucher>) => void;
}

export function VoucherPickerTable({
	restaurantId,
	selectedIds,
	onSelectionChange,
}: VoucherPickerTableProps) {
	const pickerSearch = useVouchersPickerSearch();
	const { search, ...tableState } = pickerSearch;

	const { data, isLoading } = useQuery(
		vouchersListQueryOptions(restaurantId, search),
	);

	const vouchers = data?.data ?? [];
	const pageCount = data?.meta?.totalPages ?? 1;

	const rowSelection = useMemo<RowSelectionState>(
		() => Object.fromEntries([...selectedIds.keys()].map((k) => [k, true])),
		[selectedIds],
	);

	const getRowId = useCallback((row: Voucher) => row.public_id, []);

	const onRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback(
		(updater) => {
			const next =
				typeof updater === "function" ? updater(rowSelection) : updater;
			const updated = new Map(selectedIds);

			// Add newly selected rows
			for (const [id, selected] of Object.entries(next)) {
				if (selected) {
					if (!updated.has(id)) {
						const voucher = vouchers.find((v) => v.public_id === id);
						if (voucher) updated.set(id, voucher);
					}
				} else {
					updated.delete(id);
				}
			}

			// Remove rows that were on this page but are now deselected
			for (const v of vouchers) {
				if (!next[v.public_id]) {
					updated.delete(v.public_id);
				}
			}

			onSelectionChange(updated);
		},
		[rowSelection, selectedIds, vouchers, onSelectionChange],
	);

	if (isLoading) {
		return <DataTableSkeleton columnCount={4} rowCount={5} />;
	}

	return (
		<DataTableProvider
			data={vouchers}
			columns={voucherColumns}
			getRowId={getRowId}
			entityName="Voucher"
			enableRowSelection
			controlled={{
				...tableState,
				manualFiltering: true,
				manualPagination: true,
				pageCount,
				rowSelection,
				onRowSelectionChange,
			}}
		>
			<DataTableLayout<Voucher>
				mobileList={<DataTableEmpty />}
				showBulkActions={false}
			/>
		</DataTableProvider>
	);
}
