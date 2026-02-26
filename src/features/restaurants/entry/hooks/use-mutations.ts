import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useModal } from "@/hooks/use-modal";
import {
	archiveRestaurantFn,
	createRestaurantFn,
	forceDeleteRestaurantFn,
	restoreRestaurantFn,
	updateRestaurantFn,
} from "@/server/api/restaurants/functions";
import { restaurantsKeys } from "@/server/api/restaurants/queries";
import type {
	Restaurant,
	RestaurantFormOutput,
} from "@/server/api/restaurants/schema";
import type { PaginationMeta } from "@/server/lib/types";
import { RestaurantForm } from "../form/restaurant-form";
import { useRestaurantsBulkMutation } from "./use-bulk-mutation";

export function useRestaurantsMutations() {
	const { open, close } = useModal();
	const queryClient = useQueryClient();

	const invalidate = useCallback(
		() => queryClient.invalidateQueries({ queryKey: restaurantsKeys.all }),
		[queryClient],
	);

	const createMutation = useMutation({
		mutationFn: (values: RestaurantFormOutput) =>
			createRestaurantFn({ data: values }),
		onSuccess: () => {
			toast.success("Restaurant created successfully");
			invalidate();
			close();
		},
	});

	const updateMutation = useMutation({
		mutationFn: (params: { id: string; values: RestaurantFormOutput }) =>
			updateRestaurantFn({ data: params }),
		onSuccess: () => {
			toast.success("Restaurant updated successfully");
			invalidate();
			close();
		},
	});

	const archiveMutation = useMutation({
		mutationFn: (id: string) => archiveRestaurantFn({ data: id }),
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey: restaurantsKeys.lists() });
			const previousQueries = queryClient.getQueriesData<{
				data: Restaurant[];
				meta: PaginationMeta;
			}>({ queryKey: restaurantsKeys.lists() });

			queryClient.setQueriesData<{ data: Restaurant[]; meta: PaginationMeta }>(
				{ queryKey: restaurantsKeys.lists() },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data
							.map((r) =>
								r.public_id === id
									? { ...r, deleted_at: new Date().toISOString() }
									: r,
							)
							.filter((r) => {
								// Optimistically remove from list if it's likely a "Visible" only list
								return r.public_id !== id || r.deleted_at === null;
							}),
					};
				},
			);

			return { previousQueries };
		},
		onError: (_err, _id, context) => {
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSuccess: () => {
			toast.success("Restaurant archived successfully");
		},
		onSettled: () => {
			invalidate();
		},
	});

	const restoreMutation = useMutation({
		mutationFn: (id: string) => restoreRestaurantFn({ data: id }),
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey: restaurantsKeys.lists() });
			const previousQueries = queryClient.getQueriesData<{
				data: Restaurant[];
				meta: PaginationMeta;
			}>({ queryKey: restaurantsKeys.lists() });

			queryClient.setQueriesData<{ data: Restaurant[]; meta: PaginationMeta }>(
				{ queryKey: restaurantsKeys.lists() },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.map((r) =>
							r.public_id === id ? { ...r, deleted_at: null } : r,
						),
					};
				},
			);

			return { previousQueries };
		},
		onError: (_err, _id, context) => {
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSuccess: () => {
			toast.success("Restaurant restored successfully");
		},
		onSettled: () => {
			invalidate();
		},
	});

	const forceDeleteMutation = useMutation({
		mutationFn: (id: string) => forceDeleteRestaurantFn({ data: id }),
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey: restaurantsKeys.lists() });
			const previousQueries = queryClient.getQueriesData<{
				data: Restaurant[];
				meta: PaginationMeta;
			}>({ queryKey: restaurantsKeys.lists() });

			queryClient.setQueriesData<{ data: Restaurant[]; meta: PaginationMeta }>(
				{ queryKey: restaurantsKeys.lists() },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.filter((r) => r.public_id !== id),
					};
				},
			);

			return { previousQueries };
		},
		onError: (_err, _id, context) => {
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSuccess: () => {
			toast.success("Restaurant permanently deleted");
		},
		onSettled: () => {
			invalidate();
		},
	});

	const bulkMutations = useRestaurantsBulkMutation({
		open,
		close,
		invalidate,
	});

	return useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Create Restaurant",
					description: "Add a new business location.",
					Content: RestaurantForm,
					payload: {
						onSubmit: (values) => createMutation.mutate(values),
					},
				});
			},
			openEditModal: (restaurant: Restaurant) => {
				open({
					title: "Edit Restaurant",
					description: "Update restaurant details.",
					Content: RestaurantForm,
					payload: {
						initialData: restaurant,
						onSubmit: (values) =>
							updateMutation.mutate({ id: restaurant.public_id, values }),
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
							await archiveMutation.mutateAsync(restaurant.public_id);
						},
						isPending: archiveMutation.isPending,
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
							await restoreMutation.mutateAsync(restaurant.public_id);
						},
						isPending: restoreMutation.isPending,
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
							await forceDeleteMutation.mutateAsync(restaurant.public_id);
						},
						isPending: forceDeleteMutation.isPending,
					},
				});
			},
			...bulkMutations,
		}),
		[
			open,
			createMutation,
			updateMutation,
			archiveMutation,
			restoreMutation,
			forceDeleteMutation,
			bulkMutations,
		],
	);
}
