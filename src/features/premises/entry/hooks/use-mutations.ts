import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useModal } from "@/hooks/use-modal";
import {
	archivePremiseFn,
	createPremiseFn,
	forceDeletePremiseFn,
	restorePremiseFn,
	updatePremiseFn,
} from "@/server/api/premises/functions";
import type { Premise, PremiseFormValues } from "@/server/api/premises/schema";
import { PremiseForm } from "../form/premise-form";
import { usePremisesBulkMutation } from "./use-bulk-mutation";

export function usePremisesMutations() {
	const { open, close } = useModal();
	const queryClient = useQueryClient();

	const invalidate = useCallback(
		() => queryClient.invalidateQueries({ queryKey: ["premises"] }),
		[queryClient],
	);

	const createMutation = useMutation({
		mutationFn: (values: PremiseFormValues) =>
			createPremiseFn({ data: values }),
		onSuccess: () => {
			toast.success("Premise created successfully");
			invalidate();
			close();
		},
	});

	const updateMutation = useMutation({
		mutationFn: (params: { id: string; values: PremiseFormValues }) =>
			updatePremiseFn({ data: params }),
		onSuccess: () => {
			toast.success("Premise updated successfully");
			invalidate();
			close();
		},
	});

	const archiveMutation = useMutation({
		mutationFn: (id: string) => archivePremiseFn({ data: id }),
		onSuccess: () => {
			toast.success("Premise archived successfully");
			invalidate();
		},
	});

	const restoreMutation = useMutation({
		mutationFn: (id: string) => restorePremiseFn({ data: id }),
		onSuccess: () => {
			toast.success("Premise restored successfully");
			invalidate();
		},
	});

	const forceDeleteMutation = useMutation({
		mutationFn: (id: string) => forceDeletePremiseFn({ data: id }),
		onSuccess: () => {
			toast.success("Premise permanently deleted");
			invalidate();
		},
	});

	const bulkMutations = usePremisesBulkMutation({
		open,
		close,
		invalidate,
	});

	return useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Create Premise",
					description: "Add a new business location.",
					Content: PremiseForm,
					payload: {
						onSubmit: (values) => createMutation.mutate(values),
					},
				});
			},
			openEditModal: (premise: Premise) => {
				open({
					title: "Edit Premise",
					description: "Update premise details.",
					Content: PremiseForm,
					payload: {
						initialData: premise,
						onSubmit: (values) =>
							updateMutation.mutate({ id: premise.public_id, values }),
					},
				});
			},
			openArchiveConfirm: (premise: Premise) => {
				open({
					title: "Archive Premise?",
					description: `Are you sure you want to archive "${premise.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Archive",
						onConfirm: async () => {
							await archiveMutation.mutateAsync(premise.public_id);
						},
						isPending: archiveMutation.isPending,
					},
				});
			},
			openRestoreConfirm: (premise: Premise) => {
				open({
					title: "Restore Premise?",
					description: `Are you sure you want to restore "${premise.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Restore",
						onConfirm: async () => {
							await restoreMutation.mutateAsync(premise.public_id);
						},
						isPending: restoreMutation.isPending,
					},
				});
			},
			openForceDeleteConfirm: (premise: Premise) => {
				open({
					title: "Permanently Delete?",
					description: `DANGER: Are you sure you want to permanently delete "${premise.name}"? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete Permanently",
						onConfirm: async () => {
							await forceDeleteMutation.mutateAsync(premise.public_id);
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
