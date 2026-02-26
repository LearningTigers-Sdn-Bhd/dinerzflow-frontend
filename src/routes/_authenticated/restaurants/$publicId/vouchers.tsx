import { useLiveSuspenseQuery } from "@tanstack/react-db";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { createElement, lazy, Suspense, useMemo } from "react";
import { toast } from "sonner";
import { Main } from "@/components/layout/main";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Spinner } from "@/components/ui/spinner";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { VouchersActionsProvider } from "@/features/restaurants/vouchers/vouchers-actions-context";
import { VouchersHeader } from "@/features/restaurants/vouchers/vouchers-header";
import { VouchersTable } from "@/features/restaurants/vouchers/vouchers-table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import { sessionQueryOptions } from "@/server/api/auth/query";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import type { Voucher, VoucherFormOutput } from "@/server/api/vouchers";
import {
	archiveVoucher,
	bulkArchiveVouchers,
	bulkForceDeleteVouchers,
	bulkRestoreVouchers,
	createVoucher,
	forceDeleteVoucher,
	getVouchersCollection,
	restoreVoucher,
	updateVoucher,
	vouchersListQueryOptions,
} from "@/server/api/vouchers";
import { voucherSearchSchema } from "@/server/api/vouchers/schema";

const LazyVoucherForm = lazy(() =>
	import("@/features/restaurants/vouchers/form/voucher-form").then(
		(module) => ({ default: module.VoucherForm }),
	),
);

function VoucherFormModal(props: unknown) {
	return createElement(
		Suspense,
		{
			fallback: createElement(
				"div",
				{ className: "flex min-h-28 items-center justify-center" },
				createElement(Spinner, { className: "h-5 w-5" }),
			),
		},
		createElement(LazyVoucherForm, props as never),
	);
}

function canViewVouchers(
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
	"/_authenticated/restaurants/$publicId/vouchers",
)({
	validateSearch: (search) => voucherSearchSchema.parse(search),
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps }) => {
		try {
			const session =
				await context.queryClient.ensureQueryData(sessionQueryOptions);
			const restaurantResponse = await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);

			if (
				!canViewVouchers(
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
				vouchersListQueryOptions(params.publicId, deps.search),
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
	component: VouchersPageComponent,
});

function VouchersPageComponent() {
	const { publicId } = Route.useParams();
	const search = Route.useSearch();
	const { open, close } = useModal();

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;
	const permissions = useRestaurantPermissions(restaurant);

	if (!permissions.canViewVouchers) {
		throw redirect({
			to: "/restaurants/$publicId",
			params: { publicId },
		});
	}

	const { data: allVouchers } = useLiveSuspenseQuery(
		(q) => q.from({ v: getVouchersCollection(publicId) }),
		[publicId],
	);

	const filtered = useMemo(() => {
		let items = allVouchers as Voucher[];
		if (search.status === "active") {
			items = items.filter((v) => v.deleted_at === null);
		} else if (search.status === "archived") {
			items = items.filter((v) => v.deleted_at !== null);
		}
		if (search.q) {
			const q = search.q.toLowerCase();
			items = items.filter(
				(v) =>
					v.name.toLowerCase().includes(q) || v.code.toLowerCase().includes(q),
			);
		}
		if (search.active_status !== "all") {
			const isActive = search.active_status === "active";
			items = items.filter((v) => v.active_status === isActive);
		}
		return items;
	}, [allVouchers, search]);

	const pageCount = Math.max(
		1,
		Math.ceil(filtered.length / (search.per_page ?? 10)),
	);
	const pageIndex = (search.page ?? 1) - 1;
	const paginatedData = filtered.slice(
		pageIndex * (search.per_page ?? 10),
		(pageIndex + 1) * (search.per_page ?? 10),
	);

	const voucherActions = useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Create Voucher",
					description: "Add a new voucher for this restaurant.",
					Content: VoucherFormModal,
					payload: {
						onSubmit: async (values: VoucherFormOutput) => {
							await createVoucher(publicId, values).isPersisted.promise;
							toast.success("Voucher created successfully");
							close();
						},
					},
				});
			},
			openEditModal: (voucher: Voucher) => {
				open({
					title: "Edit Voucher",
					description: "Update voucher details.",
					Content: VoucherFormModal,
					payload: {
						initialData: voucher,
						onSubmit: async (values: VoucherFormOutput) => {
							await updateVoucher(publicId, { id: voucher.public_id, values })
								.isPersisted.promise;
							toast.success("Voucher updated successfully");
							close();
						},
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
							await archiveVoucher(publicId, voucher.public_id).isPersisted
								.promise;
							toast.success("Voucher archived successfully");
						},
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
							await restoreVoucher(publicId, voucher.public_id);
							toast.success("Voucher restored successfully");
						},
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
							await forceDeleteVoucher(publicId, voucher.public_id).isPersisted
								.promise;
							toast.success("Voucher permanently deleted");
						},
					},
				});
			},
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
							await bulkArchiveVouchers(publicId, ids);
							toast.success("Selected vouchers archived successfully");
							onSuccess?.();
							close();
						},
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
							await bulkRestoreVouchers(publicId, ids);
							toast.success("Selected vouchers restored successfully");
							onSuccess?.();
							close();
						},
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
							await bulkForceDeleteVouchers(publicId, ids);
							toast.success("Selected vouchers permanently deleted");
							onSuccess?.();
							close();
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
		{ label: "Vouchers", link: null },
	]);

	return (
		<Main className="flex flex-col gap-6">
			<VouchersActionsProvider
				value={{
					...voucherActions,
					permissions: {
						canCreateVouchers: permissions.canCreateVouchers,
						canEditVouchers: permissions.canEditVouchers,
						canArchiveVouchers: permissions.canArchiveVouchers,
						canForceDeleteVouchers: permissions.canForceDeleteVouchers,
					},
				}}
			>
				<VouchersHeader />
				<VouchersTable
					data={paginatedData}
					search={search}
					pageCount={pageCount}
				/>
			</VouchersActionsProvider>
		</Main>
	);
}
