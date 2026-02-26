import { useMutation } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import type { useModal } from "@/hooks/use-modal";
import {
	archiveVoucherFn,
	forceDeleteVoucherFn,
	restoreVoucherFn,
} from "@/server/api/vouchers/functions";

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
	const bulkArchiveMutation = useMutation({
		mutationFn: async (ids: string[]) => {
			return Promise.all(
				ids.map((id) => archiveVoucherFn({ data: { restaurantId, id } })),
			);
		},
		onSuccess: () => {
			toast.success("Selected vouchers archived successfully");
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
		onSuccess: () => {
			toast.success("Selected vouchers restored successfully");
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
		onSuccess: () => {
			toast.success("Selected vouchers permanently deleted");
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
