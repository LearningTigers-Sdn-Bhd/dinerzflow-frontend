import { useCallback, useMemo } from "react";
import {
	DataTableEmpty,
	DataTableLayout,
	DataTableProvider,
	useDataTableContext,
} from "@/components/data-table";
import { formatUtcToMyt } from "@/lib/datetime";
import type { ApiKey, ApiKeySearch } from "@/server/api/api-keys/schema";
import { useApiKeyActions } from "./api-key-actions-context";
import type { ApiKeyActionHandlers } from "./data/action-menu";
import { getApiKeyColumns } from "./data/columns";
import { useApiKeysTableConfig } from "./hooks/use-api-keys-table-config";
import { useApiKeysTableUrlState } from "./hooks/use-api-keys-table-url-state";

export function ApiKeyTable({
	data,
	search,
}: {
	data: ApiKey[];
	search: ApiKeySearch;
}) {
	const {
		openCreateModal,
		openRevealModal,
		openDeleteConfirm,
		openBulkDeleteConfirm,
		permissions,
	} = useApiKeyActions();

	const actions = useMemo<ApiKeyActionHandlers>(
		() => ({
			onReveal: openRevealModal,
			onDelete: openDeleteConfirm,
		}),
		[openRevealModal, openDeleteConfirm],
	);

	const columns = useMemo(
		() => getApiKeyColumns(permissions, actions),
		[permissions, actions],
	);

	const tableUrlState = useApiKeysTableUrlState(search);
	// For now we don't have server-side pagination from backend yet, it returns all
	// but we keep the structure for consistency.
	const pageCount = 1;

	const configWithActions = useApiKeysTableConfig({
		openCreateModal,
		openBulkDeleteConfirm,
		canManageApiKeys: permissions.canManageApiKeys,
		isFiltered: tableUrlState.isFiltered,
	});

	const getRowId = useCallback((row: ApiKey) => String(row.id), []);

	return (
		<DataTableProvider
			data={data}
			columns={columns}
			getRowId={getRowId}
			config={configWithActions}
			entityName="API Key"
			enableRowSelection={permissions.canManageApiKeys}
			controlled={{
				pagination: tableUrlState.pagination,
				onPaginationChange: tableUrlState.onPaginationChange,
				manualFiltering: false,
				manualPagination: false,
				pageCount,
			}}
		>
			<DataTableLayout<ApiKey>
				mobileList={<ApiKeyMobileList />}
				showBulkActions={permissions.canManageApiKeys}
			/>
		</DataTableProvider>
	);
}

function ApiKeyMobileList() {
	const { table } = useDataTableContext<ApiKey>();
	const rows = table.getRowModel().rows;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<div
					key={row.id}
					className="rounded-lg border bg-card p-4 shadow-sm space-y-2"
				>
					<div className="flex items-center justify-between">
						<span className="font-semibold">{row.original.name}</span>
						<code className="text-xs bg-muted px-1 rounded">
							{row.original.key_prefix}...
						</code>
					</div>
					<div className="text-xs text-muted-foreground">
						Created: {formatUtcToMyt(row.original.created_at, "dd MMM yyyy")}
					</div>
				</div>
			))}
		</div>
	);
}
