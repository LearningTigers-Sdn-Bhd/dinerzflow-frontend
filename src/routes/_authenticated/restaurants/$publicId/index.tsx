import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { lazy, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { OverviewHeader } from "@/features/restaurants/overview/header";
import { RestaurantDetailsModal } from "@/features/restaurants/overview/modal/restaurant-details-modal";
import { OverviewDetails } from "@/features/restaurants/overview/overview";
import { OverviewProvider } from "@/features/restaurants/overview/overview-context";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { createLazyFormModal } from "@/lib/create-lazy-form-modal";
import { createCustomer } from "@/server/api/customers";
import type { CustomerFormOutput } from "@/server/api/customers/schema";
import { createRestaurantMember } from "@/server/api/restaurant-team";
import type { CreateMemberValues } from "@/server/api/restaurant-team/index";
import type {
	Restaurant,
	RestaurantFormOutput,
} from "@/server/api/restaurants";
import {
	archiveRestaurant,
	forceDeleteRestaurant,
	restaurantQueryOptions,
	restaurantsKeys,
	restoreRestaurant,
	updateRestaurant,
} from "@/server/api/restaurants";
import { createVoucher } from "@/server/api/vouchers";
import type { VoucherFormOutput } from "@/server/api/vouchers/schema";

const LazyRestaurantForm = lazy(() =>
	import("@/features/restaurants/entry/form/restaurant-form").then(
		(module) => ({ default: module.RestaurantForm }),
	),
);

const LazyVoucherForm = lazy(() =>
	import("@/features/restaurants/vouchers/form/voucher-form").then(
		(module) => ({ default: module.VoucherForm }),
	),
);

const LazyCustomerForm = lazy(() =>
	import("@/features/restaurants/customers/form/customer-form").then(
		(module) => ({ default: module.CustomerForm }),
	),
);

const LazyCreateMemberForm = lazy(() =>
	import("@/features/restaurants/restaurant-team/form/create-member-form").then(
		(module) => ({ default: module.CreateMemberForm }),
	),
);

const RestaurantFormModal = createLazyFormModal(LazyRestaurantForm);
const VoucherFormModal = createLazyFormModal(LazyVoucherForm);
const CustomerFormModal = createLazyFormModal(LazyCustomerForm);
const CreateMemberFormModal = createLazyFormModal(LazyCreateMemberForm);

export const Route = createFileRoute("/_authenticated/restaurants/$publicId/")({
	loader: async ({ context, params }) => {
		const data = await context.queryClient.ensureQueryData(
			restaurantQueryOptions(params.publicId),
		);
		return {
			restaurant: data.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Overview] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	const queryClient = useQueryClient();
	const { data: rawData } = useSuspenseQuery(restaurantQueryOptions(publicId));
	const restaurant = rawData.data;
	const { canEditRestaurant, canViewWebhooks } =
		useRestaurantPermissions(restaurant);
	const { open, close } = useModal();

	const actions = useMemo(
		() => ({
			openEditModal: (r: Restaurant) => {
				open({
					title: "Edit Restaurant",
					description: "Update restaurant details.",
					size: "full",
					showCloseButton: true,
					Content: RestaurantFormModal,
					payload: {
						initialData: r,
						onSubmit: async (values: RestaurantFormOutput) => {
							await updateRestaurant({ id: r.public_id, values });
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
							await archiveRestaurant(r.public_id);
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
							await forceDeleteRestaurant(r.public_id);
							toast.success("Restaurant permanently deleted");
						},
					},
				});
			},
			openCreateVoucherModal: (r: Restaurant) => {
				open({
					title: "New Voucher",
					description: "Create a new voucher for this restaurant.",
					size: "lg",
					showCloseButton: true,
					Content: VoucherFormModal,
					payload: {
						restaurantId: r.public_id,
						onSubmit: async (values: VoucherFormOutput) => {
							await createVoucher(r.public_id, values);
							toast.success("Voucher created successfully");
							queryClient.invalidateQueries({
								queryKey: restaurantsKeys.detail(r.public_id),
							});
							close();
						},
					},
				});
			},
			openCreateCustomerModal: (r: Restaurant) => {
				open({
					title: "New Customer",
					description: "Register a new customer.",
					size: "full",
					showCloseButton: true,
					Content: CustomerFormModal,
					payload: {
						restaurantId: r.public_id,
						onSubmit: async (values: CustomerFormOutput) => {
							await createCustomer(r.public_id, values);
							toast.success("Customer created successfully");
							queryClient.invalidateQueries({
								queryKey: restaurantsKeys.detail(r.public_id),
							});
							close();
						},
					},
				});
			},
			openCreateMemberModal: (r: Restaurant) => {
				open({
					title: "Create Member",
					description: "Create a new team member and assign a role.",
					size: "lg",
					showCloseButton: true,
					Content: CreateMemberFormModal,
					payload: {
						restaurantId: r.public_id,
						onSubmit: async (values: CreateMemberValues) => {
							await createRestaurantMember(r.public_id, values);
							toast.success("Member created successfully");
							queryClient.invalidateQueries({
								queryKey: restaurantsKeys.detail(r.public_id),
							});
							close();
						},
					},
				});
			},
			openDetailsModal: (r: Restaurant) => {
				open({
					title: "Restaurant Details",
					description: "View technical metadata and description.",
					size: "lg",
					showCloseButton: true,
					Content: RestaurantDetailsModal,
					payload: {
						restaurant: r,
					},
				});
			},
		}),
		[open, close, queryClient],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: null },
		],
		[restaurant.name],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<OverviewProvider
			value={{
				...actions,
				permissions: { canEditRestaurant, canViewWebhooks },
			}}
		>
			<div className="space-y-6">
				<OverviewHeader restaurant={restaurant} />
				<div className="grid gap-6">
					<OverviewDetails restaurant={restaurant} />
				</div>
			</div>
		</OverviewProvider>
	);
}
