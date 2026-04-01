import { useSuspenseQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	redirect,
	stripSearchParams,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { lazy, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { RestaurantTeamHeader } from "@/features/restaurants/restaurant-team/header";
import { RestaurantTeamProvider } from "@/features/restaurants/restaurant-team/restaurant-team-context";
import { RestaurantTeamTable } from "@/features/restaurants/restaurant-team/table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { createLazyFormModal } from "@/lib/create-lazy-form-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import type {
	AddMemberValues,
	CreateMemberValues,
	RestaurantMember,
} from "@/server/api/restaurant-team";
import {
	addRestaurantMember,
	createRestaurantMember,
	removeRestaurantMember,
	restaurantTeamQueryOptions,
	updateRestaurantMember,
} from "@/server/api/restaurant-team";
import {
	restaurantMemberSearchDefaults,
	restaurantMemberSearchSchema,
} from "@/server/api/restaurant-team/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

const LazyCreateMemberForm = lazy(() =>
	import("@/features/restaurants/restaurant-team/form/create-member-form").then(
		(module) => ({ default: module.CreateMemberForm }),
	),
);

const LazyRestaurantMemberForm = lazy(() =>
	import(
		"@/features/restaurants/restaurant-team/form/restaurant-member-form"
	).then((module) => ({ default: module.RestaurantMemberForm })),
);

const CreateMemberFormModal = createLazyFormModal(LazyCreateMemberForm);
const RestaurantMemberFormModal = createLazyFormModal(LazyRestaurantMemberForm);

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/team",
)({
	validateSearch: zodValidator(restaurantMemberSearchSchema),
	search: {
		middlewares: [stripSearchParams(restaurantMemberSearchDefaults)],
	},
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps }) => {
		try {
			const restaurantData = await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);
			await context.queryClient.ensureQueryData(
				restaurantTeamQueryOptions(params.publicId, deps.search),
			);
			return {
				restaurant: restaurantData.data,
			};
		} catch (error) {
			if (isForbiddenOrNotFoundError(error)) {
				throw redirect({
					to: "/restaurants",
					search: restaurantSearchDefaults,
				});
			}
			throw error;
		}
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Team] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	const search = Route.useSearch();
	const { open, close } = useModal();

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;
	const { isSystemStaff, canAssignMember, canCreateMember, canManageMember } =
		useRestaurantPermissions(restaurant);

	const { data: teamResponse } = useSuspenseQuery(
		restaurantTeamQueryOptions(publicId, search),
	);
	const allMembers = teamResponse.data ?? [];
	const pageCount = teamResponse.meta?.totalPages ?? 1;

	const teamActions = useMemo(
		() => ({
			openAddModal: () => {
				open({
					title: "Assign Team Member",
					description: "Assign an existing user to this business location.",
					Content: RestaurantMemberFormModal,
					payload: {
						publicId,
						onSubmit: async (values: AddMemberValues) => {
							try {
								await addRestaurantMember(publicId, values);
								toast.success("Team member assigned successfully");
								close();
							} catch (error) {
								toast.error(
									error instanceof Error
										? error.message
										: "Failed to assign team member",
								);
							}
						},
					},
				});
			},
			openCreateMemberModal: () => {
				open({
					title: "Create Team Member",
					description: "Create a new user and assign them to this location.",
					Content: CreateMemberFormModal,
					payload: {
						publicId,
						onSubmit: async (values: CreateMemberValues) => {
							try {
								await createRestaurantMember(publicId, values);
								toast.success("Member created and assigned successfully");
								close();
							} catch (error) {
								toast.error(
									error instanceof Error
										? error.message
										: "Failed to create member",
								);
							}
						},
					},
				});
			},
			openEditModal: (member: RestaurantMember) => {
				const doUpdate = async (role: string) => {
					await updateRestaurantMember(publicId, {
						id: member.id,
						role,
					});
					toast.success("Role updated successfully");
					close();
				};

				open({
					title: "Edit Role",
					description: `Update the role for ${member.user_details.name}.`,
					Content: RestaurantMemberFormModal,
					payload: {
						publicId,
						initialData: member,
						isSystemStaff,
						onSubmit: async (values: { role: string }) => {
							const isTransferringOwnership = values.role === "owner";
							const existingOwner = (allMembers as RestaurantMember[]).find(
								(m) => m.role === "owner" && m.id !== member.id,
							);

							if (isTransferringOwnership && existingOwner) {
								close();
								open({
									title: "Transfer Ownership?",
									description: `"${existingOwner.user_details.name}" is the current owner. Proceeding will demote them to Admin and make "${member.user_details.name}" the new owner. This cannot be undone.`,
									size: "sm",
									Content: ConfirmModal,
									payload: {
										variant: "destructive",
										confirmLabel: "Transfer Ownership",
										onConfirm: async () => {
											await doUpdate(values.role);
											// In standard RQ, we rely on server invalidation
											await updateRestaurantMember(publicId, {
												id: existingOwner.id,
												role: "admin",
											});
										},
									},
								});
								return;
							}

							await doUpdate(values.role);
						},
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
							await removeRestaurantMember(publicId, member.id);
							toast.success("Team member removed successfully");
						},
					},
				});
			},
		}),
		[open, close, publicId, allMembers, isSystemStaff],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Team", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<RestaurantTeamProvider
			value={{
				...teamActions,
				permissions: {
					isSystemStaff,
					canAssignMember,
					canCreateMember,
					canManageMember,
				},
			}}
		>
			<div className="space-y-6">
				<RestaurantTeamHeader />
				<RestaurantTeamTable
					data={allMembers as RestaurantMember[]}
					search={search}
					pageCount={pageCount}
				/>
			</div>
		</RestaurantTeamProvider>
	);
}
