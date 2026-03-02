import { useLiveSuspenseQuery } from "@tanstack/react-db";
import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { lazy, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Main } from "@/components/layout/main";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { RestaurantsHeader } from "@/features/restaurants/entry/header";
import { RestaurantsActionsProvider } from "@/features/restaurants/entry/restaurants-actions-context";
import { RestaurantsTable } from "@/features/restaurants/entry/table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useClientPaginatedFilter } from "@/hooks/use-client-paginated-filter";
import { useModal } from "@/hooks/use-modal";
import { useUserPermissions } from "@/hooks/use-user-permissions";
import { createLazyFormModal } from "@/lib/create-lazy-form-modal";
import type {
	Restaurant,
	RestaurantFormOutput,
} from "@/server/api/restaurants";
import {
	archiveRestaurant,
	bulkArchiveRestaurants,
	bulkForceDeleteRestaurants,
	bulkRestoreRestaurants,
	createRestaurant,
	forceDeleteRestaurant,
	restaurantsCollection,
	restaurantsQueryOptions,
	restoreRestaurant,
	updateRestaurant,
} from "@/server/api/restaurants";
import {
	type RestaurantSearch,
	restaurantSearchDefaults,
	restaurantSearchSchema,
} from "@/server/api/restaurants/schema";

const LazyRestaurantForm = lazy(() =>
	import("@/features/restaurants/entry/form/restaurant-form").then(
		(module) => ({ default: module.RestaurantForm }),
	),
);

const RestaurantFormModal = createLazyFormModal(LazyRestaurantForm);

export const Route = createFileRoute("/_authenticated/restaurants/")({
	validateSearch: zodValidator(restaurantSearchSchema),
	search: {
		middlewares: [stripSearchParams(restaurantSearchDefaults)],
	},
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		context.queryClient.ensureQueryData(restaurantsQueryOptions(deps.search)),
	component: RestaurantsPageComponent,
});

function RestaurantsPageComponent() {
	const search = Route.useSearch();
	const { open, close } = useModal();
	const { isSystemStaff } = useUserPermissions();

	const { data: allRestaurants } = useLiveSuspenseQuery(
		(q) => q.from({ r: restaurantsCollection }),
		[],
	);

	const restaurantActions = useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Create Restaurant",
					description: "Add a new business location.",
					size: "full",
					showCloseButton: true,
					Content: RestaurantFormModal,
					payload: {
						onSubmit: async (values: RestaurantFormOutput) => {
							await createRestaurant(values).isPersisted.promise;
							toast.success("Restaurant created successfully");
							close();
						},
					},
				});
			},
			openEditModal: (restaurant: Restaurant) => {
				open({
					title: "Edit Restaurant",
					description: "Update restaurant details.",
					size: "full",
					showCloseButton: true,
					Content: RestaurantFormModal,
					payload: {
						initialData: restaurant,
						onSubmit: async (values: RestaurantFormOutput) => {
							await updateRestaurant({ id: restaurant.public_id, values })
								.isPersisted.promise;
							toast.success("Restaurant updated successfully");
							close();
						},
					},
				});
			},
			openArchiveConfirm: (restaurant: Restaurant) => {
				open({
					title: "Archive Restaurant?",
					description: `Are you sure you want to archive "${restaurant.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Archive",
						onConfirm: async () => {
							await archiveRestaurant(restaurant.public_id).isPersisted.promise;
							toast.success("Restaurant archived successfully");
						},
					},
				});
			},
			openRestoreConfirm: (restaurant: Restaurant) => {
				open({
					title: "Restore Restaurant?",
					description: `Are you sure you want to restore "${restaurant.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Restore",
						onConfirm: async () => {
							await restoreRestaurant(restaurant.public_id);
							toast.success("Restaurant restored successfully");
						},
					},
				});
			},
			openForceDeleteConfirm: (restaurant: Restaurant) => {
				open({
					title: "Permanently Delete?",
					description: `DANGER: Are you sure you want to permanently delete "${restaurant.name}"? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete Permanently",
						onConfirm: async () => {
							await forceDeleteRestaurant(restaurant.public_id).isPersisted
								.promise;
							toast.success("Restaurant permanently deleted");
						},
					},
				});
			},
			openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => {
				open({
					title: "Archive Selected?",
					description: `Are you sure you want to archive ${ids.length} selected restaurant${ids.length > 1 ? "s" : ""}?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Archive Selected",
						onConfirm: async () => {
							await bulkArchiveRestaurants(ids);
							toast.success("Selected restaurants archived successfully");
							onSuccess?.();
							close();
						},
					},
				});
			},
			openBulkRestoreConfirm: (ids: string[], onSuccess?: () => void) => {
				open({
					title: "Restore Selected?",
					description: `Are you sure you want to restore ${ids.length} selected restaurant${ids.length > 1 ? "s" : ""}?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Restore Selected",
						onConfirm: async () => {
							await bulkRestoreRestaurants(ids);
							toast.success("Selected restaurants restored successfully");
							onSuccess?.();
							close();
						},
					},
				});
			},
			openBulkForceDeleteConfirm: (ids: string[], onSuccess?: () => void) => {
				open({
					title: "Permanently Delete Selected?",
					description: `DANGER: Are you sure you want to permanently delete ${ids.length} selected restaurant${ids.length > 1 ? "s" : ""}? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete Permanently",
						onConfirm: async () => {
							await bulkForceDeleteRestaurants(ids);
							toast.success("Selected restaurants permanently deleted");
							onSuccess?.();
							close();
						},
					},
				});
			},
		}),
		[open, close],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: null },
		],
		[],
	);
	useBreadcrumbs(breadcrumbs);

	const filterRestaurants = useCallback(
		(items: Restaurant[], s: RestaurantSearch) => {
			let result = items;
			if (s.status === "active") {
				result = result.filter((r) => r.deleted_at === null);
			} else if (s.status === "archived") {
				result = result.filter((r) => r.deleted_at !== null);
			}
			if (s.q) {
				const q = s.q.toLowerCase();
				result = result.filter(
					(r) =>
						r.name.toLowerCase().includes(q) ||
						r.slug.toLowerCase().includes(q),
				);
			}
			if (s.active_status !== "all") {
				const isActive = s.active_status === "active";
				result = result.filter((r) => r.active_status === isActive);
			}

			return result;
		},
		[],
	);

	const { paginatedData, pageCount } = useClientPaginatedFilter(
		allRestaurants as Restaurant[],
		search,
		filterRestaurants,
	);

	return (
		<Main className="flex flex-col gap-6">
			<RestaurantsActionsProvider
				value={{
					...restaurantActions,
					permissions: { isSystemStaff },
				}}
			>
				<RestaurantsHeader />
				<RestaurantsTable
					data={paginatedData}
					search={search}
					pageCount={pageCount}
				/>
			</RestaurantsActionsProvider>
		</Main>
	);
}
