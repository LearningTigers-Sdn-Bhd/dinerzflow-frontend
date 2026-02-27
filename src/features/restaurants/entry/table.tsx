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
import type {
	Restaurant,
	RestaurantSearch,
} from "@/server/api/restaurants/schema";
import { RestaurantCard } from "./card";
import type { RestaurantActionHandlers } from "./data/action-menu";
import { getRestaurantColumns } from "./data/columns";
import { useRestaurantsTableConfig } from "./hooks/use-restaurants-table-config";
import { useRestaurantsTableUrlState } from "./hooks/use-restaurants-table-url-state";
import { useRestaurantsActions } from "./restaurants-actions-context";

export function RestaurantsTable({
	data,
	search,
	pageCount,
}: {
	data: Restaurant[];
	search: RestaurantSearch;
	pageCount: number;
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
		permissions: { isSystemStaff },
	} = useRestaurantsActions();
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
	useEnsurePageInRange(tableUrlState.ensurePageInRange, pageCount);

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
				manualPagination: true,
				pageCount,
			}}
		>
			<DataTableLayout<Restaurant>
				mobileList={<RestaurantsMobileList actions={actions} />}
				showBulkActions={isSystemStaff}
			/>
		</DataTableProvider>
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
	const { getCardSelectionHandlers } =
		useDataTableMobileSelection<Restaurant>();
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
