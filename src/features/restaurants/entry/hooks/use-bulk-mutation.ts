import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import type { useModal } from "@/hooks/use-modal";
import {
	archiveRestaurantFn,
	forceDeleteRestaurantFn,
	restoreRestaurantFn,
} from "@/server/api/restaurants/functions";
import { restaurantsKeys } from "@/server/api/restaurants/queries";
import type { Restaurant } from "@/server/api/restaurants/schema";
import type { PaginationMeta } from "@/server/lib/types";

type UseRestaurantsBulkMutationParams = {
	open: ReturnType<typeof useModal>["open"];
	close: ReturnType<typeof useModal>["close"];
	invalidate: () => Promise<unknown>;
};

export function useRestaurantsBulkMutation({
	open,
	close,
	invalidate,
}: UseRestaurantsBulkMutationParams) {
	const queryClient = useQueryClient();

	const bulkArchiveMutation = useMutation({
		mutationFn: async (ids: string[]) => {
			return Promise.all(ids.map((id) => archiveRestaurantFn({ data: id })));
		},
		onMutate: async (ids) => {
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
							ids.includes(r.public_id)
								? { ...r, deleted_at: new Date().toISOString() }
								: r,
						),
					};
				},
			);

			return { previousQueries };
		},
		onError: (_err, _ids, context) => {
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSuccess: () => {
			toast.success("Selected restaurants archived successfully");
		},
		onSettled: () => {
			invalidate();
			close();
		},
	});

	const bulkRestoreMutation = useMutation({
		mutationFn: async (ids: string[]) => {
			return Promise.all(ids.map((id) => restoreRestaurantFn({ data: id })));
		},
		onMutate: async (ids) => {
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
							ids.includes(r.public_id) ? { ...r, deleted_at: null } : r,
						),
					};
				},
			);

			return { previousQueries };
		},
		onError: (_err, _ids, context) => {
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSuccess: () => {
			toast.success("Selected restaurants restored successfully");
		},
		onSettled: () => {
			invalidate();
			close();
		},
	});

	const bulkForceDeleteMutation = useMutation({
		mutationFn: async (ids: string[]) => {
			return Promise.all(
				ids.map((id) => forceDeleteRestaurantFn({ data: id })),
			);
		},
		onMutate: async (ids) => {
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
						data: old.data.filter((r) => !ids.includes(r.public_id)),
					};
				},
			);

			return { previousQueries };
		},
		onError: (_err, _ids, context) => {
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSuccess: () => {
			toast.success("Selected restaurants permanently deleted");
		},
		onSettled: () => {
			invalidate();
			close();
		},
	});

	return useMemo(
		() => ({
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
							await bulkArchiveMutation.mutateAsync(ids);
							onSuccess?.();
						},
						isPending: bulkArchiveMutation.isPending,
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
							await bulkRestoreMutation.mutateAsync(ids);
							onSuccess?.();
						},
						isPending: bulkRestoreMutation.isPending,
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
							await bulkForceDeleteMutation.mutateAsync(ids);
							onSuccess?.();
						},
						isPending: bulkForceDeleteMutation.isPending,
					},
				});
			},
		}),
		[open, bulkArchiveMutation, bulkRestoreMutation, bulkForceDeleteMutation],
	);
}
