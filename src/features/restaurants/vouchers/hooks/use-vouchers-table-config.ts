import type { Table } from "@tanstack/react-table";
import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { Voucher } from "@/server/api/vouchers/schema";
import { vouchersTableConfig } from "../data/control";

type BulkConfirmHandler = (ids: string[], onSuccess?: () => void) => void;

type UseVouchersTableConfigParams = {
	openCreateModal: () => void;
	openDistributeModal: (vouchers?: Voucher[]) => void;
	openBulkArchiveConfirm: BulkConfirmHandler;
	openBulkRestoreConfirm: BulkConfirmHandler;
	openBulkForceDeleteConfirm: BulkConfirmHandler;
	openBulkTogglePublicConfirm: (
		ids: string[],
		isPublic: boolean,
		onSuccess?: () => void,
	) => void;
	canCreateVouchers: boolean;
	canDistributeVouchers: boolean;
	canArchiveVouchers: boolean;
	canEditVouchers: boolean;
	canForceDeleteVouchers: boolean;
	// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
	isFiltered: (table: Table<any>) => boolean;
};

export function useVouchersTableConfig({
	openCreateModal,
	openDistributeModal,
	openBulkArchiveConfirm,
	openBulkRestoreConfirm,
	openBulkForceDeleteConfirm,
	openBulkTogglePublicConfirm,
	canCreateVouchers,
	canDistributeVouchers,
	canArchiveVouchers,
	canEditVouchers,
	canForceDeleteVouchers,
	isFiltered,
}: UseVouchersTableConfigParams) {
	return useMemo<DataTableConfig<Voucher>>(
		() => ({
			...vouchersTableConfig,
			isFiltered,
			empty: {
				...(vouchersTableConfig.empty ?? { title: "No vouchers found" }),
				action: canCreateVouchers
					? {
							label: "Create Voucher",
							onClick: openCreateModal,
						}
					: undefined,
			},
			bulkActions: [
				{
					id: "distribute",
					label: "Send Selected",
					variant: "default",
					when: ({ selectedRows }) =>
						canDistributeVouchers &&
						selectedRows.some(
							(row) => row.original.lifecycle_state === "active",
						),
					onClick: ({ table, selectedRows }) => {
						const vouchers = selectedRows
							.map((row) => row.original)
							.filter((v) => v.lifecycle_state === "active");

						if (vouchers.length > 0) {
							openDistributeModal(vouchers);
							table.resetRowSelection();
						}
					},
				},
				{
					id: "set-public",
					label: "Show to Public",
					variant: "outline",
					when: ({ selectedRows }) =>
						canEditVouchers &&
						selectedRows.some((row) => !row.original.is_public),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => !v.is_public)
							.map((v) => v.id);

						if (ids.length > 0) {
							openBulkTogglePublicConfirm(ids, true, () => {
								table.resetRowSelection();
							});
						}
					},
				},
				{
					id: "set-private",
					label: "Hide from Public",
					variant: "outline",
					when: ({ selectedRows }) =>
						canEditVouchers &&
						selectedRows.some((row) => row.original.is_public),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.is_public)
							.map((v) => v.id);

						if (ids.length > 0) {
							openBulkTogglePublicConfirm(ids, false, () => {
								table.resetRowSelection();
							});
						}
					},
				},
				{
					id: "archive",
					label: "Archive Selected",
					variant: "destructive",
					when: ({ selectedRows }) =>
						canArchiveVouchers &&
						selectedRows.some(
							(row) => row.original.lifecycle_state !== "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.lifecycle_state !== "archived")
							.map((v) => v.id);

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
						canArchiveVouchers &&
						selectedRows.some(
							(row) => row.original.lifecycle_state === "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.lifecycle_state === "archived")
							.map((v) => v.id);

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
						canForceDeleteVouchers &&
						selectedRows.some(
							(row) => row.original.lifecycle_state === "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.lifecycle_state === "archived")
							.map((v) => v.id);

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
			openBulkTogglePublicConfirm,
			openCreateModal,
			openDistributeModal,
			canCreateVouchers,
			canDistributeVouchers,
			canArchiveVouchers,
			canEditVouchers,
			canForceDeleteVouchers,
			isFiltered,
		],
	);
}
