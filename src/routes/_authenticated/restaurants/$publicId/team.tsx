import { useLiveSuspenseQuery } from "@tanstack/react-db";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { createElement, lazy, Suspense, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Spinner } from "@/components/ui/spinner";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { RestaurantTeamHeader } from "@/features/restaurants/restaurant-team/header";
import { useRestaurantTeamUrlState } from "@/features/restaurants/restaurant-team/hooks/use-team-url-state";
import { RestaurantTeamProvider } from "@/features/restaurants/restaurant-team/restaurant-team-context";
import { RestaurantTeamTable } from "@/features/restaurants/restaurant-team/table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import type {
	AddMemberValues,
	CreateMemberValues,
	RestaurantMember,
} from "@/server/api/restaurant-team";
import {
	addRestaurantMember,
	createRestaurantMember,
	getRestaurantTeamCollection,
	removeRestaurantMember,
	restaurantTeamQueryOptions,
	updateRestaurantMember,
} from "@/server/api/restaurant-team";
import { restaurantMemberSearchSchema } from "@/server/api/restaurant-team/schema";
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

function CreateMemberFormModal(props: unknown) {
	return createElement(
		Suspense,
		{
			fallback: createElement(
				"div",
				{ className: "flex min-h-28 items-center justify-center" },
				createElement(Spinner, { className: "h-5 w-5" }),
			),
		},
		createElement(LazyCreateMemberForm, props as never),
	);
}

function RestaurantMemberFormModal(props: unknown) {
	return createElement(
		Suspense,
		{
			fallback: createElement(
				"div",
				{ className: "flex min-h-28 items-center justify-center" },
				createElement(Spinner, { className: "h-5 w-5" }),
			),
		},
		createElement(LazyRestaurantMemberForm, props as never),
	);
}

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/team",
)({
	validateSearch: (search) => restaurantMemberSearchSchema.parse(search),
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps }) => {
		try {
			await context.queryClient.ensureQueryData(
				restaurantTeamQueryOptions(params.publicId, deps.search),
			);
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
	const { canAssignMember, canCreateMember, canManageMember } =
		useRestaurantPermissions(restaurant);

	const urlState = useRestaurantTeamUrlState(search);

	const { data: allMembers } = useLiveSuspenseQuery(
		(q) => q.from({ m: getRestaurantTeamCollection(publicId) }),
		[publicId],
	);

	const filtered = useMemo(() => {
		let items = allMembers as RestaurantMember[];
		if (search.q) {
			const q = search.q.toLowerCase();
			items = items.filter(
				(m) =>
					m.user_details.name.toLowerCase().includes(q) ||
					m.user_details.email.toLowerCase().includes(q),
			);
		}
		if (search.role && search.role !== "all") {
			items = items.filter((m) => m.role === search.role);
		}
		return items;
	}, [allMembers, search]);

	const pageCount = Math.max(
		1,
		Math.ceil(filtered.length / (search.per_page ?? 10)),
	);
	const pageIndex = (search.page ?? 1) - 1;
	const paginatedData = filtered.slice(
		pageIndex * (search.per_page ?? 10),
		(pageIndex + 1) * (search.per_page ?? 10),
	);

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
				open({
					title: "Edit Role",
					description: `Update the role for ${member.user_details.name}.`,
					Content: RestaurantMemberFormModal,
					payload: {
						publicId,
						initialData: member,
						onSubmit: async (values: { role: string }) => {
							await updateRestaurantMember(publicId, {
								id: member.id,
								role: values.role,
							}).isPersisted.promise;
							toast.success("Role updated successfully");
							close();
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
							await removeRestaurantMember(publicId, member.id).isPersisted
								.promise;
							toast.success("Team member removed successfully");
						},
					},
				});
			},
		}),
		[open, close, publicId],
	);

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Restaurants", link: "/restaurants" },
		{ label: restaurant.name, link: `/restaurants/${publicId}` },
		{ label: "Team", link: null },
	]);

	return (
		<RestaurantTeamProvider
			value={{
				...teamActions,
				permissions: {
					canAssignMember,
					canCreateMember,
					canManageMember,
				},
			}}
		>
			<div className="space-y-6">
				<RestaurantTeamHeader />
				<RestaurantTeamTable
					data={paginatedData}
					pageCount={pageCount}
					isFiltered={urlState.isFiltered}
					controlled={urlState}
					ensurePageInRange={urlState.ensurePageInRange}
				/>
			</div>
		</RestaurantTeamProvider>
	);
}
