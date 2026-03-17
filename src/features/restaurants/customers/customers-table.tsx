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
import type { Customer, CustomerSearch } from "@/server/api/customers/schema";
import { useCustomersActions } from "./customers-actions-context";
import { CustomerCard } from "./customers-card";
import type { CustomerActionHandlers } from "./data/action-menu";
import { getCustomerColumns } from "./data/columns";
import { useCustomersTableConfig } from "./hooks/use-customers-table-config";
import { useCustomersTableUrlState } from "./hooks/use-customers-table-url-state";

export function CustomersTable({
	data,
	search,
	pageCount,
}: {
	data: Customer[];
	search: CustomerSearch;
	pageCount: number;
}) {
	const {
		openCreateModal,
		openEditModal,
		openArchiveConfirm,
		openRestoreConfirm,
		openForceDeleteConfirm,
		openVouchersModal,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
		permissions,
	} = useCustomersActions();

	const actions = useMemo<CustomerActionHandlers>(
		() => ({
			onEdit: openEditModal,
			onArchive: openArchiveConfirm,
			onRestore: openRestoreConfirm,
			onForceDelete: openForceDeleteConfirm,
			onOpenVouchers: openVouchersModal,
		}),
		[
			openEditModal,
			openArchiveConfirm,
			openRestoreConfirm,
			openForceDeleteConfirm,
			openVouchersModal,
		],
	);

	const columns = useMemo(
		() => getCustomerColumns(permissions, actions),
		[permissions, actions],
	);

	const tableUrlState = useCustomersTableUrlState(search);
	useEnsurePageInRange(tableUrlState.ensurePageInRange, pageCount);

	const configWithActions = useCustomersTableConfig({
		openCreateModal,
		openBulkArchiveConfirm,
		openBulkRestoreConfirm,
		openBulkForceDeleteConfirm,
		canCreateCustomers: permissions.canCreateCustomers,
		canArchiveCustomers: permissions.canArchiveCustomers,
		canForceDeleteCustomers: permissions.canForceDeleteCustomers,
		isFiltered: tableUrlState.isFiltered,
	});

	const getRowId = useCallback((row: Customer) => row.public_id, []);

	return (
		<DataTableProvider
			data={data}
			columns={columns}
			getRowId={getRowId}
			config={configWithActions}
			entityName="Customer"
			enableRowSelection={permissions.canArchiveCustomers}
			controlled={{
				...tableUrlState,
				manualFiltering: true,
				manualPagination: true,
				pageCount,
			}}
		>
			<DataTableLayout<Customer>
				mobileList={
					<CustomersMobileList permissions={permissions} actions={actions} />
				}
				showBulkActions={permissions.canArchiveCustomers}
			/>
		</DataTableProvider>
	);
}

function CustomersMobileList({
	permissions,
	actions,
}: {
	permissions: {
		canEditCustomers: boolean;
		canArchiveCustomers: boolean;
		canForceDeleteCustomers: boolean;
	};
	actions: CustomerActionHandlers;
}) {
	const { table, config } = useDataTableContext<Customer>();
	const rows = table.getRowModel().rows;
	const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
	const { getCardSelectionHandlers } = useDataTableMobileSelection<Customer>();
	const enableRowSelection = table.options.enableRowSelection;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<CustomerCard
					key={row.id}
					customer={row.original}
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
