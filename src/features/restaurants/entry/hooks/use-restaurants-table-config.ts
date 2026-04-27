import { getRouteApi } from "@tanstack/react-router";
import type { Table } from "@tanstack/react-table";
import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { restaurantsTableConfig } from "../data/control";

const routeApi = getRouteApi("/_authenticated/restaurants/");

type BulkConfirmHandler = (ids: string[], onSuccess?: () => void) => void;

type UseRestaurantsTableConfigParams = {
	openCreateModal: () => void;
	openBulkArchiveConfirm: BulkConfirmHandler;
	openBulkRestoreConfirm: BulkConfirmHandler;
	openBulkForceDeleteConfirm: BulkConfirmHandler;
	canCreateRestaurant: boolean;
	// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
	isFiltered: (table: Table<any>) => boolean;
};

export function useRestaurantsTableConfig({
	openCreateModal,
	openBulkArchiveConfirm,
	openBulkRestoreConfirm,
	openBulkForceDeleteConfirm,
	canCreateRestaurant,
	isFiltered,
}: UseRestaurantsTableConfigParams) {
	const navigate = routeApi.useNavigate();

	return useMemo<DataTableConfig<Restaurant>>(
		() => ({
			...restaurantsTableConfig,
			isFiltered,
			onRowClick: (restaurant) => {
				void navigate({
					to: "/restaurants/$publicId",
					params: { publicId: restaurant.id },
				});
			},
			empty: {
				...(restaurantsTableConfig.empty ?? { title: "No restaurants found" }),
				action: canCreateRestaurant
					? {
							label: "Create Restaurant",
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
						selectedRows.some(
							(row) => row.original.lifecycle_state !== "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((restaurant) => restaurant.lifecycle_state !== "archived")
							.map((restaurant) => restaurant.id);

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
							(row) => row.original.lifecycle_state === "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((restaurant) => restaurant.lifecycle_state === "archived")
							.map((restaurant) => restaurant.id);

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
							(row) => row.original.lifecycle_state === "archived",
						),
					onClick: ({ table, selectedRows }) => {
						const ids = selectedRows
							.map((row) => row.original)
							.filter((restaurant) => restaurant.lifecycle_state === "archived")
							.map((restaurant) => restaurant.id);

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
			canCreateRestaurant,
			isFiltered,
			navigate,
		],
	);
}
