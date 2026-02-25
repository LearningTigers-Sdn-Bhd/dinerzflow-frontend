import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useModal } from "@/hooks/use-modal";
import {
	addPremiseMemberFn,
	createMemberFn,
	removePremiseMemberFn,
	updatePremiseMemberFn,
} from "@/server/api/premise-team/functions";
import type { PremiseMember } from "@/server/api/premise-team/schema";
import { CreateMemberForm } from "../form/create-member-form";
import { PremiseMemberForm } from "../form/premise-member-form";

export function usePremiseTeamMutations(publicId: string) {
	const { open, close } = useModal();
	const queryClient = useQueryClient();

	const invalidate = useCallback(
		() =>
			queryClient.invalidateQueries({ queryKey: ["premise-team", publicId] }),
		[queryClient, publicId],
	);

	const addMutation = useMutation({
		mutationFn: (values: { email: string; role: string }) =>
			addPremiseMemberFn({ data: { premiseId: publicId, ...values } }),
		onSuccess: () => {
			toast.success("Team member assigned successfully");
			invalidate();
			close();
		},
		onError: (error: Error) => {
			toast.error(error.message || "Failed to assign team member");
		},
	});

	const createMutation = useMutation({
		mutationFn: (values: {
			name: string;
			email: string;
			phone_number?: string;
			role: string;
			password?: string;
			password_confirmation?: string;
		}) =>
			createMemberFn({
				data: {
					premiseId: publicId,
					role: values.role,
					user: {
						name: values.name,
						email: values.email,
						phone_number: values.phone_number,
						password: values.password,
						password_confirmation: values.password_confirmation,
					},
				},
			}),
		onSuccess: () => {
			toast.success("Member created and assigned successfully");
			invalidate();
			close();
		},
		onError: (error: Error) => {
			toast.error(error.message || "Failed to create member");
		},
	});

	const updateMutation = useMutation({
		mutationFn: (params: { id: number; role: string }) =>
			updatePremiseMemberFn({ data: params }),
		onSuccess: () => {
			toast.success("Role updated successfully");
			invalidate();
			close();
		},
	});

	const removeMutation = useMutation({
		mutationFn: (id: number) => removePremiseMemberFn({ data: id }),
		onSuccess: () => {
			toast.success("Team member removed successfully");
			invalidate();
		},
	});

	return useMemo(
		() => ({
			openAddModal: () => {
				open({
					title: "Assign Team Member",
					description: "Assign an existing user to this business location.",
					Content: PremiseMemberForm,
					payload: {
						publicId,
						onSubmit: (values) => addMutation.mutate(values),
					},
				});
			},
			openCreateMemberModal: () => {
				open({
					title: "Create Team Member",
					description: "Create a new user and assign them to this location.",
					Content: CreateMemberForm,
					payload: {
						publicId,
						onSubmit: (values) => createMutation.mutate(values),
					},
				});
			},
			openEditModal: (member: PremiseMember) => {
				open({
					title: "Edit Role",
					description: `Update the role for ${member.user_details.name}.`,
					Content: PremiseMemberForm,
					payload: {
						publicId,
						initialData: member,
						onSubmit: (values) =>
							updateMutation.mutate({ id: member.id, role: values.role }),
					},
				});
			},
			openRemoveConfirm: (member: PremiseMember) => {
				open({
					title: "Remove Member?",
					description: `Are you sure you want to remove "${member.user_details.name}" from this premise?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Remove Member",
						onConfirm: async () => {
							await removeMutation.mutateAsync(member.id);
						},
						isPending: removeMutation.isPending,
					},
				});
			},
		}),
		[
			open,
			addMutation,
			createMutation,
			updateMutation,
			removeMutation,
			publicId,
		],
	);
}
