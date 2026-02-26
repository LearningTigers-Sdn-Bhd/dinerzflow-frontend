import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { createElement, lazy, Suspense, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Spinner } from "@/components/ui/spinner";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { OverviewHeader } from "@/features/restaurants/overview/header";
import { OverviewDetails } from "@/features/restaurants/overview/overview";
import { OverviewProvider } from "@/features/restaurants/overview/overview-context";
import { QuickActions } from "@/features/restaurants/overview/quick-actions";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import type {
	Restaurant,
	RestaurantFormOutput,
} from "@/server/api/restaurants";
import {
	archiveRestaurant,
	forceDeleteRestaurant,
	restaurantQueryOptions,
	restoreRestaurant,
	updateRestaurant,
} from "@/server/api/restaurants";

const LazyRestaurantForm = lazy(() =>
	import("@/features/restaurants/entry/form/restaurant-form").then(
		(module) => ({ default: module.RestaurantForm }),
	),
);

function RestaurantFormModal(props: unknown) {
	return createElement(
		Suspense,
		{
			fallback: createElement(
				"div",
				{ className: "flex min-h-28 items-center justify-center" },
				createElement(Spinner, { className: "h-5 w-5" }),
			),
		},
		createElement(LazyRestaurantForm, props as never),
	);
}

export const Route = createFileRoute("/_authenticated/restaurants/$publicId/")({
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	const { data: rawData } = useSuspenseQuery(restaurantQueryOptions(publicId));
	const restaurant = rawData.data;
	const { canEditRestaurant } = useRestaurantPermissions(restaurant);
	const { open, close } = useModal();

	const actions = useMemo(
		() => ({
			openEditModal: (r: Restaurant) => {
				open({
					title: "Edit Restaurant",
					description: "Update restaurant details.",
					Content: RestaurantFormModal,
					payload: {
						initialData: r,
						onSubmit: async (values: RestaurantFormOutput) => {
							await updateRestaurant({ id: r.public_id, values }).isPersisted
								.promise;
							toast.success("Restaurant updated successfully");
							close();
						},
					},
				});
			},
			openArchiveConfirm: (r: Restaurant) => {
				open({
					title: "Archive Restaurant?",
					description: `Are you sure you want to archive "${r.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Archive",
						onConfirm: async () => {
							await archiveRestaurant(r.public_id).isPersisted.promise;
							toast.success("Restaurant archived successfully");
						},
					},
				});
			},
			openRestoreConfirm: (r: Restaurant) => {
				open({
					title: "Restore Restaurant?",
					description: `Are you sure you want to restore "${r.name}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Restore",
						onConfirm: async () => {
							await restoreRestaurant(r.public_id);
							toast.success("Restaurant restored successfully");
						},
					},
				});
			},
			openForceDeleteConfirm: (r: Restaurant) => {
				open({
					title: "Permanently Delete?",
					description: `DANGER: Are you sure you want to permanently delete "${r.name}"? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete Permanently",
						onConfirm: async () => {
							await forceDeleteRestaurant(r.public_id).isPersisted.promise;
							toast.success("Restaurant permanently deleted");
						},
					},
				});
			},
		}),
		[open, close],
	);

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Restaurants", link: "/restaurants" },
		{ label: restaurant.name, link: null },
	]);

	return (
		<OverviewProvider
			value={{
				...actions,
				permissions: { canEditRestaurant },
			}}
		>
			<div className="space-y-6">
				<OverviewHeader restaurant={restaurant} />
				<div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
					<div
						className={
							canEditRestaurant
								? "md:col-span-2 lg:col-span-3"
								: "md:col-span-3 lg:col-span-4"
						}
					>
						<OverviewDetails restaurant={restaurant} />
					</div>
					{canEditRestaurant && (
						<div className="md:col-span-1 lg:col-span-1">
							<QuickActions restaurant={restaurant} />
						</div>
					)}
				</div>
			</div>
		</OverviewProvider>
	);
}
