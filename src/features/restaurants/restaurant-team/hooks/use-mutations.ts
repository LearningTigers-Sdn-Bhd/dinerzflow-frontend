import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useModal } from "@/hooks/use-modal";
import {
	addRestaurantMemberFn,
	createMemberFn,
	removeRestaurantMemberFn,
	updateRestaurantMemberFn,
} from "@/server/api/restaurant-team/functions";
import { restaurantTeamKeys } from "@/server/api/restaurant-team/queries";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
import { CreateMemberForm } from "../form/create-member-form";
import { RestaurantMemberForm } from "../form/restaurant-member-form";

export function useRestaurantTeamMutations(publicId: string) {
	const { open, close } = useModal();
	const queryClient = useQueryClient();

	const invalidate = useCallback(
		() =>
			queryClient.invalidateQueries({
				queryKey: restaurantTeamKeys.lists(publicId),
			}),
		[queryClient, publicId],
	);

	const addMutation = useMutation({
		mutationFn: (values: { email: string; role: string }) =>
			addRestaurantMemberFn({ data: { restaurantId: publicId, ...values } }),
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
					restaurantId: publicId,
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
			updateRestaurantMemberFn({ data: params }),
		onSuccess: () => {
			toast.success("Role updated successfully");
			invalidate();
			close();
		},
	});

	const removeMutation = useMutation({
		mutationFn: (id: number) => removeRestaurantMemberFn({ data: id }),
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
					Content: RestaurantMemberForm,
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
			openEditModal: (member: RestaurantMember) => {
				open({
					title: "Edit Role",
					description: `Update the role for ${member.user_details.name}.`,
					Content: RestaurantMemberForm,
					payload: {
						publicId,
						initialData: member,
						onSubmit: (values) =>
							updateMutation.mutate({ id: member.id, role: values.role }),
					},
				});
			},
			openRemoveConfirm: (member: RestaurantMember) => {
				open({
					title: "Remove Member?",
					description: `Are you sure you want to remove "${member.user_details.name}" from this restaurant?`,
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
