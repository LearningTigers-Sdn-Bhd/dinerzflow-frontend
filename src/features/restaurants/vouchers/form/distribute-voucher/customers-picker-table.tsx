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
import { useCustomersPickerSearch } from "@/features/restaurants/vouchers/hooks/use-customers-picker-search";
import { customersListQueryOptions } from "@/server/api/customers";
import type { Customer } from "@/server/api/customers/schema";

const customerColumns: ColumnDef<Customer>[] = [
	{
		accessorKey: "name",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
		cell: ({ row }) => (
			<span className="font-medium text-sm">{row.original.name}</span>
		),
	},
	{
		accessorKey: "email",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Email" />
		),
		cell: ({ row }) => {
			const email = row.original.email;
			return email ? (
				<span className="text-sm">{email}</span>
			) : (
				<span className="text-muted-foreground italic text-xs">—</span>
			);
		},
	},
	{
		accessorKey: "phone",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Phone" />
		),
		cell: ({ row }) => {
			const phone = row.original.phone;
			return phone ? (
				<span className="text-sm font-mono">{phone}</span>
			) : (
				<span className="text-muted-foreground italic text-xs">—</span>
			);
		},
	},
	{
		accessorKey: "status",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: ({ row }) => {
			const isArchived = row.original.deleted_at !== null;
			return (
				<Badge variant={isArchived ? "outline" : "default"}>
					{isArchived ? "Archived" : "Active"}
				</Badge>
			);
		},
	},
];

interface CustomersPickerTableProps {
	restaurantId: string;
	selectedIds: Map<string, Customer>;
	onSelectionChange: (updated: Map<string, Customer>) => void;
}

export function CustomersPickerTable({
	restaurantId,
	selectedIds,
	onSelectionChange,
}: CustomersPickerTableProps) {
	const pickerSearch = useCustomersPickerSearch();
	const { search, ...tableState } = pickerSearch;

	const { data, isLoading } = useQuery(
		customersListQueryOptions(restaurantId, search),
	);

	const customers = data?.data ?? [];
	const pageCount = data?.meta?.totalPages ?? 1;

	const rowSelection = useMemo<RowSelectionState>(
		() => Object.fromEntries([...selectedIds.keys()].map((k) => [k, true])),
		[selectedIds],
	);

	const getRowId = useCallback((row: Customer) => row.public_id, []);

	const onRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback(
		(updater) => {
			const next =
				typeof updater === "function" ? updater(rowSelection) : updater;
			const updated = new Map(selectedIds);

			// Add newly selected rows
			for (const [id, selected] of Object.entries(next)) {
				if (selected) {
					if (!updated.has(id)) {
						const customer = customers.find((c) => c.public_id === id);
						if (customer) updated.set(id, customer);
					}
				} else {
					updated.delete(id);
				}
			}

			// Remove rows that were on this page but are now deselected
			for (const c of customers) {
				if (!next[c.public_id]) {
					updated.delete(c.public_id);
				}
			}

			onSelectionChange(updated);
		},
		[rowSelection, selectedIds, customers, onSelectionChange],
	);

	if (isLoading) {
		return <DataTableSkeleton columnCount={4} rowCount={5} />;
	}

	return (
		<DataTableProvider
			data={customers}
			columns={customerColumns}
			getRowId={getRowId}
			entityName="Customer"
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
			<DataTableLayout<Customer>
				mobileList={<DataTableEmpty />}
				showBulkActions={false}
			/>
		</DataTableProvider>
	);
}
