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
import { CustomersActionsProvider } from "@/features/restaurants/customers/customers-actions-context";
import { CustomersHeader } from "@/features/restaurants/customers/customers-header";
import { CustomersTable } from "@/features/restaurants/customers/customers-table";
import { CustomerLoyaltyPointsModal } from "@/features/restaurants/customers/modal/customer-loyalty-points-modal";
import { ExportSpreadsheetsModal } from "@/features/restaurants/customers/modal/export-spreadsheets-modal";
import { ImportCustomersModal } from "@/features/restaurants/customers/modal/import-customers-modal";
import { ReviewModal } from "@/features/restaurants/customers/modal/review-modal";
import { VouchersModal } from "@/features/restaurants/customers/modal/vouchers-modal";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { createLazyFormModal } from "@/lib/create-lazy-form-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import { sessionQueryOptions } from "@/server/api/auth/query";
import type { Customer, CustomerFormOutput } from "@/server/api/customers";
import {
	archiveCustomer,
	bulkArchiveCustomers,
	bulkForceDeleteCustomers,
	bulkRestoreCustomers,
	createCustomer,
	customersListQueryOptions,
	forceDeleteCustomer,
	restoreCustomer,
	updateCustomer,
} from "@/server/api/customers";
import {
	customerSearchDefaults,
	customerSearchSchema,
} from "@/server/api/customers/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

const LazyCustomerForm = lazy(() =>
	import("@/features/restaurants/customers/form/customer-form").then(
		(module) => ({ default: module.CustomerForm }),
	),
);

const CustomerFormModal = createLazyFormModal(LazyCustomerForm);

function canViewCustomers(
	sessionRole: string | undefined,
	restaurantRole: string | null | undefined,
) {
	const isSystemStaff =
		sessionRole === "super_admin" || sessionRole === "admin";
	const isOrganizer = sessionRole === "organizer";
	const isRestaurantRoleAllowed =
		restaurantRole === "restaurant_owner" ||
		restaurantRole === "restaurant_admin" ||
		restaurantRole === "restaurant_member";

	return isSystemStaff || isOrganizer || isRestaurantRoleAllowed;
}

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/customers",
)({
	validateSearch: zodValidator(customerSearchSchema),
	search: {
		middlewares: [stripSearchParams(customerSearchDefaults)],
	},
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps }) => {
		try {
			const session =
				await context.queryClient.ensureQueryData(sessionQueryOptions);
			const restaurantResponse = await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);

			if (
				!canViewCustomers(
					session?.role,
					restaurantResponse.data.current_user_role,
				)
			) {
				throw redirect({
					to: "/restaurants/$publicId",
					params: { publicId: params.publicId },
				});
			}

			await context.queryClient.ensureQueryData(
				customersListQueryOptions(params.publicId, deps.search),
			);

			return {
				restaurant: restaurantResponse.data,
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
				title: `[Customers] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: CustomersPageComponent,
});

function CustomersPageComponent() {
	const { publicId } = Route.useParams();
	const search = Route.useSearch();
	const { open, close } = useModal();

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;
	const permissions = useRestaurantPermissions(restaurant);

	if (!permissions.canViewCustomers) {
		throw redirect({
			to: "/restaurants/$publicId",
			params: { publicId },
		});
	}

	const { data: customersResponse } = useSuspenseQuery(
		customersListQueryOptions(publicId, search),
	);
	const customers = customersResponse.data ?? [];
	const pageCount = customersResponse.meta?.totalPages ?? 1;

	const customerActions = useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Add Customer",
					description: "Add a new customer profile for this restaurant.",
					size: "full",
					showCloseButton: true,
					Content: CustomerFormModal,
					payload: {
						onSubmit: async (values: CustomerFormOutput) => {
							await createCustomer(publicId, values);
							toast.success("Customer created successfully");
							close();
						},
					},
				});
			},
			openEditModal: (customer: Customer) => {
				open({
					title: "Edit Customer",
					description: "Update customer details.",
					size: "full",
					showCloseButton: true,
					Content: CustomerFormModal,
					payload: {
						initialData: customer,
						onSubmit: async (values: CustomerFormOutput) => {
							await updateCustomer(publicId, {
								id: customer.public_id,
								values,
							});
							toast.success("Customer updated successfully");
							close();
						},
					},
				});
			},
			openArchiveConfirm: (customer: Customer) => {
				const label = customer.email ?? customer.phone ?? "this customer";
				open({
					title: "Archive Customer?",
					description: `Are you sure you want to archive "${label}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Archive",
						onConfirm: async () => {
							await archiveCustomer(publicId, customer.public_id);
							toast.success("Customer archived successfully");
						},
					},
				});
			},
			openRestoreConfirm: (customer: Customer) => {
				const label = customer.email ?? customer.phone ?? "this customer";
				open({
					title: "Restore Customer?",
					description: `Are you sure you want to restore "${label}"?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Restore",
						onConfirm: async () => {
							await restoreCustomer(publicId, customer.public_id);
							toast.success("Customer restored successfully");
						},
					},
				});
			},
			openForceDeleteConfirm: (customer: Customer) => {
				const label = customer.email ?? customer.phone ?? "this customer";
				open({
					title: "Permanently Delete?",
					description: `DANGER: Are you sure you want to permanently delete "${label}"? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete Permanently",
						onConfirm: async () => {
							await forceDeleteCustomer(publicId, customer.public_id);
							toast.success("Customer permanently deleted");
						},
					},
				});
			},
			openVouchersModal: (customer: Customer) => {
				open({
					title: "Received Vouchers",
					description: `Vouchers currently held by ${customer.name || customer.phone}`,
					size: "md",
					Content: VouchersModal,
					payload: {
						restaurantId: publicId,
						customer,
					},
				});
			},
			openLoyaltyPointsModal: (customer: Customer) => {
				open({
					title: "Customer Loyalty Points",
					description: `Loyalty points summary and transaction history for ${customer.name || customer.phone}`,
					size: "full",
					showCloseButton: true,
					Content: CustomerLoyaltyPointsModal,
					payload: {
						restaurantId: publicId,
						customer,
					},
				});
			},
			openReviewModal: (customer: Customer) => {
				open({
					title: "Customer Review",
					description: `Review details submitted by ${customer.name || customer.phone}`,
					size: "lg",
					Content: ReviewModal,
					payload: {
						restaurantId: publicId,
						customer,
					},
				});
			},
			openExportModal: () => {
				open({
					title: "Export Customer Spreadsheets",
					description: "View past exports or generate a new one.",
					size: "lg",
					Content: ExportSpreadsheetsModal,
					payload: {
						restaurantId: publicId,
					},
				});
			},
			openImportModal: () => {
				open({
					title: "Import Customers",
					description:
						"Upload a spreadsheet to bulk create or update customers.",
					size: "lg",
					Content: ImportCustomersModal,
					payload: {
						restaurantId: publicId,
					},
				});
			},
			openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => {
				open({
					title: "Archive Selected?",
					description: `Are you sure you want to archive ${ids.length} selected customer${ids.length > 1 ? "s" : ""}?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Archive Selected",
						onConfirm: async () => {
							await bulkArchiveCustomers(publicId, ids);
							toast.success("Selected customers archived successfully");
							onSuccess?.();
							close();
						},
					},
				});
			},
			openBulkRestoreConfirm: (ids: string[], onSuccess?: () => void) => {
				open({
					title: "Restore Selected?",
					description: `Are you sure you want to restore ${ids.length} selected customer${ids.length > 1 ? "s" : ""}?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Restore Selected",
						onConfirm: async () => {
							await bulkRestoreCustomers(publicId, ids);
							toast.success("Selected customers restored successfully");
							onSuccess?.();
							close();
						},
					},
				});
			},
			openBulkForceDeleteConfirm: (ids: string[], onSuccess?: () => void) => {
				open({
					title: "Permanently Delete Selected?",
					description: `DANGER: Are you sure you want to permanently delete ${ids.length} selected customer${ids.length > 1 ? "s" : ""}? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete Permanently",
						onConfirm: async () => {
							await bulkForceDeleteCustomers(publicId, ids);
							toast.success("Selected customers permanently deleted");
							onSuccess?.();
							close();
						},
					},
				});
			},
		}),
		[open, close, publicId],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Customers", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<CustomersActionsProvider
			value={{
				...customerActions,
				permissions: {
					canCreateCustomers: permissions.canCreateCustomers,
					canEditCustomers: permissions.canEditCustomers,
					canArchiveCustomers: permissions.canArchiveCustomers,
					canForceDeleteCustomers: permissions.canForceDeleteCustomers,
				},
			}}
		>
			<div className="space-y-6">
				<CustomersHeader />
				<CustomersTable
					data={customers as Customer[]}
					search={search}
					pageCount={pageCount}
					restaurant={restaurant}
				/>
			</div>
		</CustomersActionsProvider>
	);
}
