import type { Table } from "@tanstack/react-table";
import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { Customer } from "@/server/api/customers/schema";
import { customersTableConfig } from "../data/control";

type BulkConfirmHandler = (ids: string[], onSuccess?: () => void) => void;

type UseCustomersTableConfigParams = {
	openCreateModal: () => void;
	openBulkArchiveConfirm: BulkConfirmHandler;
	openBulkRestoreConfirm: BulkConfirmHandler;
	openBulkForceDeleteConfirm: BulkConfirmHandler;
	canCreateCustomers: boolean;
	canArchiveCustomers: boolean;
	canForceDeleteCustomers: boolean;
	// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
	isFiltered: (table: Table<any>) => boolean;
};

export function useCustomersTableConfig({
	openCreateModal,
	openBulkArchiveConfirm,
	openBulkRestoreConfirm,
	openBulkForceDeleteConfirm,
	canCreateCustomers,
	canArchiveCustomers,
	canForceDeleteCustomers,
	isFiltered,
}: UseCustomersTableConfigParams) {
	return useMemo<DataTableConfig<Customer>>(
		() => ({
			...customersTableConfig,
			isFiltered,
			empty: {
				...(customersTableConfig.empty ?? { title: "No customers found" }),
				action: canCreateCustomers
					? {
							label: "Add Customer",
							onClick: openCreateModal,
						}
					: undefined,
			},
			bulkActions: [
				{
					id: "archive",
					label: "Archive Selected",
					variant: "destructive",
					when: ({ selectedRows }) =>
						canArchiveCustomers &&
						selectedRows.some(
							(row) => row.original.lifecycle_state !== "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((c) => c.lifecycle_state !== "archived")
							.map((c) => c.id);

						if (ids.length > 0) {
							openBulkArchiveConfirm(ids, () => {
								table.resetRowSelection();
							});
						}
					},
				},
				{
					id: "restore",
					label: "Restore Selected",
					variant: "outline",
					when: ({ selectedRows }) =>
						canArchiveCustomers &&
						selectedRows.some(
							(row) => row.original.lifecycle_state === "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((c) => c.lifecycle_state === "archived")
							.map((c) => c.id);

						if (ids.length > 0) {
							openBulkRestoreConfirm(ids, () => {
								table.resetRowSelection();
							});
						}
					},
				},
				{
					id: "force-remove",
					label: "Force Remove",
					variant: "destructive",
					when: ({ selectedRows }) =>
						canForceDeleteCustomers &&
						selectedRows.some(
							(row) => row.original.lifecycle_state === "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((c) => c.lifecycle_state === "archived")
							.map((c) => c.id);

						if (ids.length > 0) {
							openBulkForceDeleteConfirm(ids, () => {
								table.resetRowSelection();
							});
						}
					},
				},
			],
		}),
		[
			openBulkArchiveConfirm,
			openBulkForceDeleteConfirm,
			openBulkRestoreConfirm,
			openCreateModal,
			canCreateCustomers,
			canArchiveCustomers,
			canForceDeleteCustomers,
			isFiltered,
		],
	);
}
