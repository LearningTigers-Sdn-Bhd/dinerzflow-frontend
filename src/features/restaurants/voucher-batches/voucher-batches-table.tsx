import type { Row } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import {
	DataTableEmpty,
	DataTableLayout,
	DataTableProvider,
	useDataTableContext,
	useDataTableMobileSelection,
} from "@/components/data-table";
import { cn } from "@/lib/utils";
import type {
	VoucherBatch,
	VoucherBatchSearch,
} from "@/server/api/voucher-batches/schema";
import { getVoucherBatchColumns } from "./data/columns";
import { RecipientsTable } from "./expanded-row/customers-table";
import { useVoucherBatchesTableConfig } from "./hooks/use-voucher-batches-table-config";
import { useVoucherBatchesTableUrlState } from "./hooks/use-voucher-batches-table-url-state";
import { VoucherBatchCard } from "./voucher-batch-card";
import { useVoucherBatchesActions } from "./voucher-batches-actions-context";

export function VoucherBatchesTable({
	restaurantPublicId,
	data,
	search,
	pageCount,
}: {
	restaurantPublicId: string;
	data: VoucherBatch[];
	search: VoucherBatchSearch;
	pageCount: number;
}) {
	const { openResendConfirm, openBulkResendConfirm, permissions } =
		useVoucherBatchesActions();
	const tableUrlState = useVoucherBatchesTableUrlState(search);

	const actions = useMemo(
		() => ({ onResend: openResendConfirm }),
		[openResendConfirm],
	);

	const columns = useMemo(
		() => getVoucherBatchColumns(permissions, actions),
		[permissions, actions],
	);

	const renderSubComponent = useCallback(
		({ row }: { row: Row<VoucherBatch> }) => (
			<RecipientsTable
				batchPublicId={row.original.public_id}
				restaurantPublicId={restaurantPublicId}
			/>
		),
		[restaurantPublicId],
	);

	const config = useVoucherBatchesTableConfig({
		openBulkResendConfirm,
		canResendVoucherBatches: permissions.canResendVoucherBatches,
		renderSubComponent,
	});

	const getRowId = useCallback((row: VoucherBatch) => row.public_id, []);

	return (
		<DataTableProvider
			data={data}
			columns={columns}
			getRowId={getRowId}
			config={config}
			entityName="Voucher Batch"
			enableRowSelection={permissions.canResendVoucherBatches}
			controlled={{
				...tableUrlState,
				manualFiltering: true,
				manualPagination: true,
				manualSorting: true,
				pageCount,
			}}
		>
			<DataTableLayout
				showBulkActions={permissions.canResendVoucherBatches}
				mobileList={
					<VoucherBatchesMobileList
						permissions={permissions}
						actions={actions}
					/>
				}
			/>
		</DataTableProvider>
	);
}

function VoucherBatchesMobileList({
	permissions,
	actions,
}: {
	permissions: { canResendVoucherBatches: boolean };
	actions: { onResend: (batch: VoucherBatch) => void };
}) {
	const { table } = useDataTableContext<VoucherBatch>();
	const { openRecipientsModal } = useVoucherBatchesActions();
	const rows = table.getRowModel().rows;
	const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
	const { getCardSelectionHandlers } =
		useDataTableMobileSelection<VoucherBatch>();
	const enableRowSelection = table.options.enableRowSelection;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => {
				return (
					<VoucherBatchCard
						key={row.id}
						batch={row.original}
						permissions={permissions}
						actions={actions}
						onViewRecipients={() => openRecipientsModal(row.original)}
						className={cn(
							"cursor-pointer select-none border transition-colors",
							row.getIsSelected() && "border-primary ring-1 ring-primary/40",
						)}
						{...(enableRowSelection
							? getCardSelectionHandlers(row, hasSelectedRows)
							: { onClick: () => openRecipientsModal(row.original) })}
					/>
				);
			})}
		</div>
	);
}
