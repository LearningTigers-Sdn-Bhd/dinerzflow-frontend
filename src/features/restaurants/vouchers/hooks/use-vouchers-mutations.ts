import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useModal } from "@/hooks/use-modal";
import {
	archiveVoucherFn,
	createVoucherFn,
	forceDeleteVoucherFn,
	restoreVoucherFn,
	updateVoucherFn,
} from "@/server/api/vouchers/functions";
import type { Voucher, VoucherFormValues } from "@/server/api/vouchers/schema";
import { VoucherForm } from "../form/voucher-form";
import { useVouchersBulkMutation } from "./use-vouchers-bulk-mutation";

export function useVouchersMutations(restaurantId: string) {
	const { open, close } = useModal();
	const queryClient = useQueryClient();

	const invalidate = useCallback(
		() =>
			queryClient.invalidateQueries({ queryKey: ["vouchers", restaurantId] }),
		[queryClient, restaurantId],
	);

	const createMutation = useMutation({
		mutationFn: (values: VoucherFormValues) =>
			createVoucherFn({ data: { restaurantId, values } }),
		onSuccess: () => {
			toast.success("Voucher created successfully");
			invalidate();
			close();
		},
	});

	const updateMutation = useMutation({
		mutationFn: (params: { id: string; values: VoucherFormValues }) =>
			updateVoucherFn({
				data: { restaurantId, id: params.id, values: params.values },
			}),
		onSuccess: () => {
			toast.success("Voucher updated successfully");
			invalidate();
			close();
		},
	});

	const archiveMutation = useMutation({
		mutationFn: (id: string) =>
			archiveVoucherFn({ data: { restaurantId, id } }),
		onSuccess: () => {
			toast.success("Voucher archived successfully");
			invalidate();
		},
	});

	const restoreMutation = useMutation({
		mutationFn: (id: string) =>
			restoreVoucherFn({ data: { restaurantId, id } }),
		onSuccess: () => {
			toast.success("Voucher restored successfully");
			invalidate();
		},
	});

	const forceDeleteMutation = useMutation({
		mutationFn: (id: string) =>
			forceDeleteVoucherFn({ data: { restaurantId, id } }),
		onSuccess: () => {
			toast.success("Voucher permanently deleted");
			invalidate();
		},
	});

	const bulkMutations = useVouchersBulkMutation({
		restaurantId,
		open,
		close,
		invalidate,
	});

	return useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Create Voucher",
					description: "Add a new voucher for this restaurant.",
					Content: VoucherForm,
					payload: {
						onSubmit: (values) => createMutation.mutate(values),
					},
				});
			},
			openEditModal: (voucher: Voucher) => {
				open({
					title: "Edit Voucher",
					description: "Update voucher details.",
					Content: VoucherForm,
					payload: {
						initialData: voucher,
						onSubmit: (values) =>
							updateMutation.mutate({ id: voucher.public_id, values }),
					},
				});
			},
			openArchiveConfirm: (voucher: Voucher) => {
				open({
					title: "Archive Voucher?",
					description: `Are you sure you want to archive "${voucher.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Archive",
						onConfirm: async () => {
							await archiveMutation.mutateAsync(voucher.public_id);
						},
						isPending: archiveMutation.isPending,
					},
				});
			},
			openRestoreConfirm: (voucher: Voucher) => {
				open({
					title: "Restore Voucher?",
					description: `Are you sure you want to restore "${voucher.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Restore",
						onConfirm: async () => {
							await restoreMutation.mutateAsync(voucher.public_id);
						},
						isPending: restoreMutation.isPending,
					},
				});
			},
			openForceDeleteConfirm: (voucher: Voucher) => {
				open({
					title: "Permanently Delete?",
					description: `DANGER: Are you sure you want to permanently delete "${voucher.name}"? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete Permanently",
						onConfirm: async () => {
							await forceDeleteMutation.mutateAsync(voucher.public_id);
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
