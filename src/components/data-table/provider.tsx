import {
	type ColumnDef,
	type ColumnFiltersState,
	type ExpandedState,
	getCoreRowModel,
	getExpandedRowModel,
	getFacetedRowModel,
	getFacetedUniqueValues,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type OnChangeFn,
	type PaginationState,
	type SortingState,
	useReactTable,
	type VisibilityState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { type DataTableConfig, DataTableContext } from "./context";

interface DataTableProviderProps<TData> {
	data: TData[];
	columns: ColumnDef<TData, unknown>[];
	config?: DataTableConfig<TData>;
	entityName?: string;
	children: React.ReactNode;
	getRowId?: (row: TData) => string;
	controlled?: {
		sorting?: SortingState;
		onSortingChange?: OnChangeFn<SortingState>;
		columnFilters?: ColumnFiltersState;
		onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
		pagination?: PaginationState;
		onPaginationChange?: OnChangeFn<PaginationState>;
		manualFiltering?: boolean;
		manualSorting?: boolean;
		manualPagination?: boolean;
		pageCount?: number;
		rowSelection?: Record<string, boolean>;
		onRowSelectionChange?: OnChangeFn<Record<string, boolean>>;
	};
	enableRowSelection?: boolean;
	/** Per-row predicate — return false to disable selection for a specific row. */
	enableRowSelectionFn?: (
		row: import("@tanstack/react-table").Row<TData>,
	) => boolean;
}

export function DataTableProvider<TData>({
	data = [],
	columns,
	config,
	entityName,
	children,
	getRowId,
	controlled,
	enableRowSelection = true,
	enableRowSelectionFn,
}: DataTableProviderProps<TData>) {
	const [rowSelection, setRowSelection] = useState({});
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [expanded, setExpanded] = useState<ExpandedState>({});

	// Internal state fallbacks
	const [internalSorting, setInternalSorting] = useState<SortingState>([]);
	const [internalColumnFilters, setInternalColumnFilters] =
		useState<ColumnFiltersState>([]);
	const [internalPagination, setInternalPagination] = useState<PaginationState>(
		{
			pageIndex: 0,
			pageSize: 10,
		},
	);

	const resolvedSorting = controlled?.sorting;
	const resolvedOnSortingChange = controlled?.onSortingChange;
	const resolvedColumnFilters = controlled?.columnFilters;
	const resolvedOnColumnFiltersChange = controlled?.onColumnFiltersChange;
	const resolvedPagination = controlled?.pagination;
	const resolvedOnPaginationChange = controlled?.onPaginationChange;

	const resolvedManualFiltering = controlled?.manualFiltering;
	const resolvedManualSorting = controlled?.manualSorting;
	const resolvedManualPagination = controlled?.manualPagination;
	const resolvedPageCount = controlled?.pageCount;

	const columnsWithSelection = useMemo(() => {
		if (!enableRowSelection) return columns;

		const hasSelectColumn = columns.some((column) => column.id === "select");
		if (hasSelectColumn) return columns;

		const selectColumn: ColumnDef<TData, unknown> = {
			id: "select",
			header: ({ table }) => (
				<Checkbox
					checked={table.getIsAllPageRowsSelected()}
					onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
					aria-label="Select all"
					className="translate-y-[2px]"
				/>
			),
			cell: ({ row }) => (
				<Checkbox
					checked={row.getIsSelected()}
					onCheckedChange={(value) => row.toggleSelected(!!value)}
					aria-label="Select row"
					className="translate-y-[2px]"
				/>
			),
			enableSorting: false,
			enableHiding: false,
			meta: { sticky: "left" },
		};

		return [selectColumn, ...columns];
	}, [columns, enableRowSelection]);

	const table = useReactTable({
		data,
		columns: columnsWithSelection,
		getRowId,
		state: {
			sorting: resolvedSorting ?? internalSorting,
			columnVisibility,
			rowSelection: controlled?.rowSelection ?? rowSelection,
			columnFilters: resolvedColumnFilters ?? internalColumnFilters,
			pagination: resolvedPagination ?? internalPagination,
			expanded,
		},
		enableRowSelection: enableRowSelectionFn ?? enableRowSelection,
		onRowSelectionChange: controlled?.onRowSelectionChange ?? setRowSelection,
		onSortingChange: resolvedOnSortingChange ?? setInternalSorting,
		onColumnVisibilityChange: setColumnVisibility,
		onColumnFiltersChange:
			resolvedOnColumnFiltersChange ?? setInternalColumnFilters,
		onPaginationChange: resolvedOnPaginationChange ?? setInternalPagination,
		onExpandedChange: setExpanded,
		getRowCanExpand: config?.getRowCanExpand,

		// Manual logic
		manualFiltering: resolvedManualFiltering,
		manualSorting: resolvedManualSorting,
		manualPagination: resolvedManualPagination,
		pageCount: resolvedPageCount,

		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFacetedRowModel: getFacetedRowModel(),
		getFacetedUniqueValues: getFacetedUniqueValues(),
		getExpandedRowModel: getExpandedRowModel(),
	});

	const value = {
		table: table as unknown as import("@tanstack/react-table").Table<unknown>,
		config: config as DataTableConfig<unknown> | undefined,
		entityName,
	};

	return (
		<DataTableContext.Provider value={value}>
			{children}
		</DataTableContext.Provider>
	);
}
