import { getRouteApi } from "@tanstack/react-router";
import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { Premise } from "@/server/api/premises/schema";
import { premisesTableConfig } from "../data/control";
import { isPremisesFilterDirty } from "./premises-filter-dirty";

const routeApi = getRouteApi("/_authenticated/premises/");

type BulkConfirmHandler = (ids: string[], onSuccess?: () => void) => void;

type UsePremisesTableConfigParams = {
	openCreateModal: () => void;
	openBulkArchiveConfirm: BulkConfirmHandler;
	openBulkRestoreConfirm: BulkConfirmHandler;
	openBulkForceDeleteConfirm: BulkConfirmHandler;
};

export function usePremisesTableConfig({
	openCreateModal,
	openBulkArchiveConfirm,
	openBulkRestoreConfirm,
	openBulkForceDeleteConfirm,
}: UsePremisesTableConfigParams) {
	const navigate = routeApi.useNavigate();

	return useMemo<DataTableConfig<Premise>>(
		() => ({
			...premisesTableConfig,
			isFiltered: isPremisesFilterDirty,
			onRowClick: (premise) => {
				void navigate({
					to: "/premises/$publicId",
					params: { publicId: premise.public_id },
				});
			},
			empty: {
				...(premisesTableConfig.empty ?? { title: "No premises found" }),
				action: {
					label: "Create Premise",
					onClick: openCreateModal,
				},
			},
			bulkActions: [
				{
					id: "archive",
					label: "Archive Selected",
					variant: "destructive",
					when: ({ selectedRows }) =>
						selectedRows.some(
							(row) => (row.original.deleted_at ?? null) === null,
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((premise) => premise.deleted_at === null)
							.map((premise) => premise.public_id);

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
						selectedRows.some(
							(row) => (row.original.deleted_at ?? null) !== null,
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((premise) => premise.deleted_at !== null)
							.map((premise) => premise.public_id);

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
						selectedRows.some(
							(row) => (row.original.deleted_at ?? null) !== null,
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((premise) => premise.deleted_at !== null)
							.map((premise) => premise.public_id);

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
			navigate,
		],
	);
}
