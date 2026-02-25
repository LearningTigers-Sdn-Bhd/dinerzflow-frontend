import { flexRender } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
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
import type { Premise, PremiseSearch } from "@/server/api/premises/schema";
import { PremiseCard } from "./card";
import { getPremiseColumns } from "./data/columns";
import { usePremisesMutations } from "./hooks/use-mutations";
import { usePremisesMobileSelection } from "./hooks/use-premises-mobile-selection";
import { usePremisesTableConfig } from "./hooks/use-premises-table-config";
import { usePremisesTableUrlState } from "./hooks/use-premises-table-url-state";

export function PremisesTable({
	data,
	search,
	pageCount,
}: {
	data: Premise[];
	search: PremiseSearch;
	pageCount: number;
}) {
	const { isSystemStaff } = useUserPermissions();
	const columns = useMemo(
		() => getPremiseColumns(isSystemStaff),
		[isSystemStaff],
	);
	const {
		openCreateModal,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
	} = usePremisesMutations();
	const configWithActions = usePremisesTableConfig({
		openCreateModal,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
	});
	const tableUrlState = usePremisesTableUrlState(search);

	const getRowId = useCallback((row: Premise) => row.public_id, []);

	return (
		<DataTableProvider
			data={data}
			columns={columns}
			getRowId={getRowId}
			config={configWithActions}
			entityName="Premise"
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
								<PremisesTableHeader />
							</TableHeader>
							<TableBody>
								<PremisesTableBody />
							</TableBody>
						</Table>
					</div>
				</DataTableView>

				<DataTableView mode="mobile">
					<PremisesMobileList />
				</DataTableView>

				<DataTablePagination />

				{isSystemStaff && <DataTableBulkActions />}
			</div>
		</DataTableProvider>
	);
}

function PremisesTableHeader() {
	const { table } = useDataTableContext<Premise>();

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

function PremisesTableBody() {
	const { table, config } = useDataTableContext<Premise>();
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

function PremisesMobileList() {
	const { table, config } = useDataTableContext<Premise>();
	const rows = table.getRowModel().rows;
	const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
	const { getCardSelectionHandlers } = usePremisesMobileSelection();
	const enableRowSelection = table.options.enableRowSelection;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<PremiseCard
					key={row.id}
					premise={row.original}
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
