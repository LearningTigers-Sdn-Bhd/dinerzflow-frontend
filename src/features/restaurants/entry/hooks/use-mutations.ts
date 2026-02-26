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
import type {
	Restaurant,
	RestaurantFormValues,
} from "@/server/api/restaurants/schema";
import { RestaurantForm } from "../form/restaurant-form";
import { useRestaurantsBulkMutation } from "./use-bulk-mutation";

export function useRestaurantsMutations() {
	const { open, close } = useModal();
	const queryClient = useQueryClient();

	const invalidate = useCallback(
		() => queryClient.invalidateQueries({ queryKey: ["restaurants"] }),
		[queryClient],
	);

	const createMutation = useMutation({
		mutationFn: (values: RestaurantFormValues) =>
			createRestaurantFn({ data: values }),
		onSuccess: () => {
			toast.success("Restaurant created successfully");
			invalidate();
			close();
		},
	});

	const updateMutation = useMutation({
		mutationFn: (params: { id: string; values: RestaurantFormValues }) =>
			updateRestaurantFn({ data: params }),
		onSuccess: () => {
			toast.success("Restaurant updated successfully");
			invalidate();
			close();
		},
	});

	const archiveMutation = useMutation({
		mutationFn: (id: string) => archiveRestaurantFn({ data: id }),
		onSuccess: () => {
			toast.success("Restaurant archived successfully");
			invalidate();
		},
	});

	const restoreMutation = useMutation({
		mutationFn: (id: string) => restoreRestaurantFn({ data: id }),
		onSuccess: () => {
			toast.success("Restaurant restored successfully");
			invalidate();
		},
	});

	const forceDeleteMutation = useMutation({
		mutationFn: (id: string) => forceDeleteRestaurantFn({ data: id }),
		onSuccess: () => {
			toast.success("Restaurant permanently deleted");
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
