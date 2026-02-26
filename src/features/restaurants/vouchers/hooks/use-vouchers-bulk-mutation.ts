import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import type { useModal } from "@/hooks/use-modal";
import {
	archiveVoucherFn,
	forceDeleteVoucherFn,
	restoreVoucherFn,
} from "@/server/api/vouchers/functions";
import { vouchersKeys } from "@/server/api/vouchers/queries";
import type { Voucher } from "@/server/api/vouchers/schema";
import type { PaginationMeta } from "@/server/lib/types";

type UseVouchersBulkMutationParams = {
	restaurantId: string;
	open: ReturnType<typeof useModal>["open"];
	close: ReturnType<typeof useModal>["close"];
	invalidate: () => Promise<unknown>;
};

export function useVouchersBulkMutation({
	restaurantId,
	open,
	close,
	invalidate,
}: UseVouchersBulkMutationParams) {
	const queryClient = useQueryClient();

	const bulkArchiveMutation = useMutation({
		mutationFn: async (ids: string[]) => {
			return Promise.all(
				ids.map((id) => archiveVoucherFn({ data: { restaurantId, id } })),
			);
		},
		onMutate: async (ids) => {
			await queryClient.cancelQueries({
				queryKey: vouchersKeys.lists(restaurantId),
			});
			const previousQueries = queryClient.getQueriesData<{
				data: Voucher[];
				meta: PaginationMeta;
			}>({ queryKey: vouchersKeys.lists(restaurantId) });

			queryClient.setQueriesData<{ data: Voucher[]; meta: PaginationMeta }>(
				{ queryKey: vouchersKeys.lists(restaurantId) },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.map((v) =>
							ids.includes(v.public_id)
								? { ...v, deleted_at: new Date().toISOString() }
								: v,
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
			toast.success("Selected vouchers archived successfully");
		},
		onSettled: () => {
			invalidate();
			close();
		},
	});

	const bulkRestoreMutation = useMutation({
		mutationFn: async (ids: string[]) => {
			return Promise.all(
				ids.map((id) => restoreVoucherFn({ data: { restaurantId, id } })),
			);
		},
		onMutate: async (ids) => {
			await queryClient.cancelQueries({
				queryKey: vouchersKeys.lists(restaurantId),
			});
			const previousQueries = queryClient.getQueriesData<{
				data: Voucher[];
				meta: PaginationMeta;
			}>({ queryKey: vouchersKeys.lists(restaurantId) });

			queryClient.setQueriesData<{ data: Voucher[]; meta: PaginationMeta }>(
				{ queryKey: vouchersKeys.lists(restaurantId) },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.map((v) =>
							ids.includes(v.public_id) ? { ...v, deleted_at: null } : v,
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
			toast.success("Selected vouchers restored successfully");
		},
		onSettled: () => {
			invalidate();
			close();
		},
	});

	const bulkForceDeleteMutation = useMutation({
		mutationFn: async (ids: string[]) => {
			return Promise.all(
				ids.map((id) => forceDeleteVoucherFn({ data: { restaurantId, id } })),
			);
		},
		onMutate: async (ids) => {
			await queryClient.cancelQueries({
				queryKey: vouchersKeys.lists(restaurantId),
			});
			const previousQueries = queryClient.getQueriesData<{
				data: Voucher[];
				meta: PaginationMeta;
			}>({ queryKey: vouchersKeys.lists(restaurantId) });

			queryClient.setQueriesData<{ data: Voucher[]; meta: PaginationMeta }>(
				{ queryKey: vouchersKeys.lists(restaurantId) },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.filter((v) => !ids.includes(v.public_id)),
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
			toast.success("Selected vouchers permanently deleted");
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
					description: `Are you sure you want to archive ${ids.length} selected voucher${ids.length > 1 ? "s" : ""}?`,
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
					description: `Are you sure you want to restore ${ids.length} selected voucher${ids.length > 1 ? "s" : ""}?`,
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
					description: `DANGER: Are you sure you want to permanently delete ${ids.length} selected voucher${ids.length > 1 ? "s" : ""}? This action cannot be undone.`,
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
