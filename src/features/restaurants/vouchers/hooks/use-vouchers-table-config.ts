import type { Table } from "@tanstack/react-table";
import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { Voucher } from "@/server/api/vouchers/schema";
import { vouchersTableConfig } from "../data/control";

type BulkConfirmHandler = (ids: string[], onSuccess?: () => void) => void;

type UseVouchersTableConfigParams = {
	openCreateModal: () => void;
	openBulkArchiveConfirm: BulkConfirmHandler;
	openBulkRestoreConfirm: BulkConfirmHandler;
	openBulkForceDeleteConfirm: BulkConfirmHandler;
	openBulkTogglePublicConfirm: (
		ids: string[],
		isPublic: boolean,
		onSuccess?: () => void,
	) => void;
	canCreateVouchers: boolean;
	canArchiveVouchers: boolean;
	canForceDeleteVouchers: boolean;
	// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
	isFiltered: (table: Table<any>) => boolean;
};

export function useVouchersTableConfig({
	openCreateModal,
	openBulkArchiveConfirm,
	openBulkRestoreConfirm,
	openBulkForceDeleteConfirm,
	openBulkTogglePublicConfirm,
	canCreateVouchers,
	canArchiveVouchers,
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
					id: "archive",
					label: "Archive Selected",
					variant: "destructive",
					when: ({ selectedRows }) =>
						canArchiveVouchers &&
						selectedRows.some(
							(row) => (row.original.deleted_at ?? null) === null,
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.deleted_at === null)
							.map((v) => v.public_id);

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
							(row) => (row.original.deleted_at ?? null) !== null,
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.deleted_at !== null)
							.map((v) => v.public_id);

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
							(row) => (row.original.deleted_at ?? null) !== null,
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.deleted_at !== null)
							.map((v) => v.public_id);

						if (ids.length > 0) {
							openBulkForceDeleteConfirm(ids, () => {
								table.resetRowSelection();
							});
						}
					},
				},
				{
					id: "make-public",
					label: "Make Public",
					variant: "outline",
					when: ({ selectedRows }) =>
						canArchiveVouchers &&
						selectedRows.some((row) => !row.original.is_public),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => !v.is_public)
							.map((v) => v.public_id);

						if (ids.length > 0) {
							openBulkTogglePublicConfirm(ids, true, () => {
								table.resetRowSelection();
							});
						}
					},
				},
				{
					id: "make-private",
					label: "Make Private",
					variant: "outline",
					when: ({ selectedRows }) =>
						canArchiveVouchers &&
						selectedRows.some((row) => row.original.is_public),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((v) => v.is_public)
							.map((v) => v.public_id);

						if (ids.length > 0) {
							openBulkTogglePublicConfirm(ids, false, () => {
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
			canCreateVouchers,
			canArchiveVouchers,
			canForceDeleteVouchers,
			isFiltered,
		],
	);
}
