import { flexRender } from "@tanstack/react-table";
import { useCallback, useEffect, useMemo } from "react";
import {
	DataTableBulkActions,
	DataTableEmpty,
	DataTablePagination,
	DataTableProvider,
	DataTableToolbar,
	DataTableView,
	useDataTableContext,
} from "@/components/data-table";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useUserPermissions } from "@/hooks/use-user-permissions";
import { cn } from "@/lib/utils";
import type {
	Restaurant,
	RestaurantSearch,
} from "@/server/api/restaurants/schema";
import { RestaurantCard } from "./card";
import type { RestaurantActionHandlers } from "./data/action-menu";
import { getRestaurantColumns } from "./data/columns";
import { useRestaurantsMutations } from "./hooks/use-mutations";
import { useRestaurantsMobileSelection } from "./hooks/use-restaurants-mobile-selection";
import { useRestaurantsTableConfig } from "./hooks/use-restaurants-table-config";
import { useRestaurantsTableUrlState } from "./hooks/use-restaurants-table-url-state";

export function RestaurantsTable({
	data,
	search,
	pageCount,
}: {
	data: Restaurant[];
	search: RestaurantSearch;
	pageCount: number;
}) {
	const { isSystemStaff } = useUserPermissions();
	const {
		openCreateModal,
		openEditModal,
		openArchiveConfirm,
		openRestoreConfirm,
		openForceDeleteConfirm,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
	} = useRestaurantsMutations();
	const actions = useMemo<RestaurantActionHandlers>(
		() => ({
			onEdit: openEditModal,
			onArchive: openArchiveConfirm,
			onRestore: openRestoreConfirm,
			onForceDelete: openForceDeleteConfirm,
		}),
		[
			openEditModal,
			openArchiveConfirm,
			openRestoreConfirm,
			openForceDeleteConfirm,
		],
	);
	const columns = useMemo(
		() => getRestaurantColumns(isSystemStaff, actions),
		[isSystemStaff, actions],
	);
	const tableUrlState = useRestaurantsTableUrlState(search);
	const { ensurePageInRange } = tableUrlState;

	useEffect(() => {
		ensurePageInRange(pageCount);
	}, [ensurePageInRange, pageCount]);

	const configWithActions = useRestaurantsTableConfig({
		openCreateModal,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
		canCreateRestaurant: isSystemStaff,
		isFiltered: tableUrlState.isFiltered,
	});

	const getRowId = useCallback((row: Restaurant) => row.public_id, []);

	return (
		<DataTableProvider
			data={data}
			columns={columns}
			getRowId={getRowId}
			config={configWithActions}
			entityName="Restaurant"
			enableRowSelection={isSystemStaff}
			controlled={{
				...tableUrlState,
				manualFiltering: true,
				manualSorting: true,
				manualPagination: true,
				pageCount,
			}}
		>
			<div className="space-y-4">
				<DataTableToolbar />

				<DataTableView mode="desktop">
					<div className="rounded-md border bg-card overflow-hidden">
						<Table>
							<TableHeader className="bg-muted/50">
								<RestaurantsTableHeader />
							</TableHeader>
							<TableBody>
								<RestaurantsTableBody />
							</TableBody>
						</Table>
					</div>
				</DataTableView>

				<DataTableView mode="mobile">
					<RestaurantsMobileList actions={actions} />
				</DataTableView>

				<DataTablePagination />

				{isSystemStaff && <DataTableBulkActions />}
			</div>
		</DataTableProvider>
	);
}

function RestaurantsTableHeader() {
	const { table } = useDataTableContext<Restaurant>();

	return (
		<>
			{table.getHeaderGroups().map((headerGroup) => (
				<TableRow key={headerGroup.id}>
					{headerGroup.headers.map((header) => (
						<TableHead key={header.id}>
							{header.isPlaceholder
								? null
								: flexRender(
										header.column.columnDef.header,
										header.getContext(),
									)}
						</TableHead>
					))}
				</TableRow>
			))}
		</>
	);
}

function RestaurantsTableBody() {
	const { table, config } = useDataTableContext<Restaurant>();
	const rows = table.getRowModel().rows;

	if (rows.length === 0) {
		return (
			<TableRow>
				<TableCell
					colSpan={table.getAllColumns().length}
					className="h-[400px] text-center"
				>
					<DataTableEmpty />
				</TableCell>
			</TableRow>
		);
	}

	return (
		<>
			{rows.map((row) => (
				<TableRow
					key={row.id}
					data-state={row.getIsSelected() && "selected"}
					className={cn(config?.onRowClick && "cursor-pointer")}
					onClick={() => config?.onRowClick?.(row.original)}
				>
					{row.getVisibleCells().map((cell) => (
						<TableCell
							key={cell.id}
							onClick={(e) => {
								if (
									cell.column.id === "select" ||
									cell.column.id === "actions"
								) {
									e.stopPropagation();
								}
							}}
						>
							{flexRender(cell.column.columnDef.cell, cell.getContext())}
						</TableCell>
					))}
				</TableRow>
			))}
		</>
	);
}

function RestaurantsMobileList({
	actions,
}: {
	actions: RestaurantActionHandlers;
}) {
	const { table, config } = useDataTableContext<Restaurant>();
	const rows = table.getRowModel().rows;
	const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
	const { getCardSelectionHandlers } = useRestaurantsMobileSelection();
	const enableRowSelection = table.options.enableRowSelection;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<RestaurantCard
					key={row.id}
					restaurant={row.original}
					actions={actions}
					className={cn(
						"cursor-pointer select-none border transition-colors",
						row.getIsSelected() && "border-primary ring-1 ring-primary/40",
					)}
					{...(enableRowSelection
						? getCardSelectionHandlers(row, hasSelectedRows)
						: { onClick: () => config?.onRowClick?.(row.original) })}
				/>
			))}
		</div>
	);
}
