import { useCallback, useMemo } from "react";
import {
	DataTableEmpty,
	DataTableLayout,
	DataTableProvider,
	useDataTableContext,
	useDataTableMobileSelection,
} from "@/components/data-table";
import { useEnsurePageInRange } from "@/hooks/use-table-url-state";
import { cn } from "@/lib/utils";
import type { Voucher, VoucherSearch } from "@/server/api/vouchers/schema";
import type { VoucherActionHandlers } from "./data/action-menu";
import { getVoucherColumns } from "./data/columns";
import { useVouchersTableConfig } from "./hooks/use-vouchers-table-config";
import { useVouchersTableUrlState } from "./hooks/use-vouchers-table-url-state";
import { useVouchersActions } from "./vouchers-actions-context";
import { VoucherCard } from "./vouchers-card";

export function VouchersTable({
	data,
	search,
	pageCount,
}: {
	data: Voucher[];
	search: VoucherSearch;
	pageCount: number;
}) {
	const {
		openCreateModal,
		openEditModal,
		openArchiveConfirm,
		openRestoreConfirm,
		openForceDeleteConfirm,
		openTogglePublicConfirm,
		openPreviewModal,
		openDistributeToAllConfirm,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
		openBulkTogglePublicConfirm,
		permissions,
	} = useVouchersActions();
	const actions = useMemo<VoucherActionHandlers>(
		() => ({
			onEdit: openEditModal,
			onArchive: openArchiveConfirm,
			onRestore: openRestoreConfirm,
			onForceDelete: openForceDeleteConfirm,
			onPreview: openPreviewModal,
			onDistributeToAll: openDistributeToAllConfirm,
			onTogglePublic: openTogglePublicConfirm,
		}),
		[
			openEditModal,
			openArchiveConfirm,
			openRestoreConfirm,
			openForceDeleteConfirm,
			openPreviewModal,
			openDistributeToAllConfirm,
			openTogglePublicConfirm,
		],
	);
	const columns = useMemo(
		() => getVoucherColumns(permissions, actions),
		[permissions, actions],
	);
	const tableUrlState = useVouchersTableUrlState(search);
	useEnsurePageInRange(tableUrlState.ensurePageInRange, pageCount);

	const configWithActions = useVouchersTableConfig({
		openCreateModal,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
		openBulkTogglePublicConfirm,
		canCreateVouchers: permissions.canCreateVouchers,
		canArchiveVouchers: permissions.canArchiveVouchers,
		canEditVouchers: permissions.canEditVouchers,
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
				manualPagination: true,
				pageCount,
			}}
		>
			<DataTableLayout<Voucher>
				mobileList={
					<VouchersMobileList permissions={permissions} actions={actions} />
				}
				showBulkActions={permissions.canArchiveVouchers}
			/>
		</DataTableProvider>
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
	const { getCardSelectionHandlers } = useDataTableMobileSelection<Voucher>();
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
