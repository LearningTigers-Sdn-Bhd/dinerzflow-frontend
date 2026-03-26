import type { Table } from "@tanstack/react-table";
import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { ApiKey } from "@/server/api/api-keys/schema";
import { apiKeysTableConfig } from "../data/control";

type UseApiKeysTableConfigParams = {
	openCreateModal: () => void;
	openBulkDeleteConfirm: (ids: number[]) => void;
	canManageApiKeys: boolean;
	// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
	isFiltered: (table: Table<any>) => boolean;
};

export function useApiKeysTableConfig({
	openCreateModal,
	openBulkDeleteConfirm,
	canManageApiKeys,
	isFiltered,
}: UseApiKeysTableConfigParams) {
	return useMemo<DataTableConfig<ApiKey>>(
		() => ({
			...apiKeysTableConfig,
			isFiltered,
			empty: {
				...(apiKeysTableConfig.empty ?? { title: "No API keys found" }),
				action: canManageApiKeys
					? {
							label: "Create API Key",
							onClick: openCreateModal,
						}
					: undefined,
			},
			bulkActions: [
				{
					id: "delete",
					label: "Revoke Selected",
					variant: "destructive",
					when: () => canManageApiKeys,
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows.map((row) => row.original.id);

						if (ids.length > 0) {
							openBulkDeleteConfirm(ids);
							table.resetRowSelection();
						}
					},
				},
			],
		}),
		[openCreateModal, openBulkDeleteConfirm, canManageApiKeys, isFiltered],
	);
}
