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
import { cn } from "@/lib/utils";
import type { Voucher, VoucherSearch } from "@/server/api/vouchers/schema";
import type { VoucherActionHandlers } from "./data/action-menu";
import { getVoucherColumns } from "./data/columns";
import { useVouchersMobileSelection } from "./hooks/use-vouchers-mobile-selection";
import { useVouchersMutations } from "./hooks/use-vouchers-mutations";
import { useVouchersTableConfig } from "./hooks/use-vouchers-table-config";
import { useVouchersTableUrlState } from "./hooks/use-vouchers-table-url-state";
import { VoucherCard } from "./vouchers-card";

export function VouchersTable({
	restaurantId,
	data,
	search,
	pageCount,
	permissions,
}: {
	restaurantId: string;
	data: Voucher[];
	search: VoucherSearch;
	pageCount: number;
	permissions: {
		canCreateVouchers: boolean;
		canEditVouchers: boolean;
		canArchiveVouchers: boolean;
		canForceDeleteVouchers: boolean;
	};
}) {
	const {
		openCreateModal,
		openEditModal,
		openArchiveConfirm,
		openRestoreConfirm,
		openForceDeleteConfirm,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
	} = useVouchersMutations(restaurantId);
	const actions = useMemo<VoucherActionHandlers>(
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
		() => getVoucherColumns(permissions, actions),
		[permissions, actions],
	);
	const tableUrlState = useVouchersTableUrlState(search);
	const { ensurePageInRange } = tableUrlState;

	useEffect(() => {
		ensurePageInRange(pageCount);
	}, [ensurePageInRange, pageCount]);

	const configWithActions = useVouchersTableConfig({
		openCreateModal,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
		canCreateVouchers: permissions.canCreateVouchers,
		canArchiveVouchers: permissions.canArchiveVouchers,
		canForceDeleteVouchers: permissions.canForceDeleteVouchers,
		isFiltered: tableUrlState.isFiltered,
	});

	const getRowId = useCallback((row: Voucher) => row.public_id, []);

	return (
		<DataTableProvider
			data={data}
			columns={columns}
			getRowId={getRowId}
			config={configWithActions}
			entityName="Voucher"
			enableRowSelection={permissions.canArchiveVouchers}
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
								<VouchersTableHeader />
							</TableHeader>
							<TableBody>
								<VouchersTableBody />
							</TableBody>
						</Table>
					</div>
				</DataTableView>

				<DataTableView mode="mobile">
					<VouchersMobileList permissions={permissions} actions={actions} />
				</DataTableView>

				<DataTablePagination />

				{permissions.canArchiveVouchers && <DataTableBulkActions />}
			</div>
		</DataTableProvider>
	);
}

function VouchersTableHeader() {
	const { table } = useDataTableContext<Voucher>();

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

function VouchersTableBody() {
	const { table, config } = useDataTableContext<Voucher>();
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

function VouchersMobileList({
	permissions,
	actions,
}: {
	permissions: {
		canEditVouchers: boolean;
		canArchiveVouchers: boolean;
		canForceDeleteVouchers: boolean;
	};
	actions: VoucherActionHandlers;
}) {
	const { table, config } = useDataTableContext<Voucher>();
	const rows = table.getRowModel().rows;
	const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
	const { getCardSelectionHandlers } = useVouchersMobileSelection();
	const enableRowSelection = table.options.enableRowSelection;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<VoucherCard
					key={row.id}
					voucher={row.original}
					permissions={permissions}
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
