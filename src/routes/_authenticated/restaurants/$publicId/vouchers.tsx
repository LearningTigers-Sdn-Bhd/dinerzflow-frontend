import { useLiveSuspenseQuery } from "@tanstack/react-db";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	redirect,
	stripSearchParams,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { QrCode } from "lucide-react";
import { lazy, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Button } from "@/components/ui/button";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { ScanVoucherForm } from "@/features/restaurants/vouchers/form/scan-voucher-form";
import { VouchersActionsProvider } from "@/features/restaurants/vouchers/vouchers-actions-context";
import { VouchersHeader } from "@/features/restaurants/vouchers/vouchers-header";
import { VoucherPreviewModal } from "@/features/restaurants/vouchers/vouchers-preview-modal";
import { VouchersTable } from "@/features/restaurants/vouchers/vouchers-table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useClientPaginatedFilter } from "@/hooks/use-client-paginated-filter";
import { useModal } from "@/hooks/use-modal";
import { createLazyFormModal } from "@/lib/create-lazy-form-modal";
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
	distributeAllVouchersToAllFn,
	distributeVoucherToAllFn,
	forceDeleteVoucher,
	getVouchersCollection,
	restoreVoucher,
	updateVoucher,
	vouchersListQueryOptions,
} from "@/server/api/vouchers";
import {
	type VoucherSearch,
	voucherSearchDefaults,
	voucherSearchSchema,
} from "@/server/api/vouchers/schema";

const LazyVoucherForm = lazy(() =>
	import("@/features/restaurants/vouchers/form/voucher-form").then(
		(module) => ({ default: module.VoucherForm }),
	),
);

const VoucherFormModal = createLazyFormModal(LazyVoucherForm);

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
	validateSearch: zodValidator(voucherSearchSchema),
	search: {
		middlewares: [stripSearchParams(voucherSearchDefaults)],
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
	const queryClient = useQueryClient();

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

	const filterVouchers = useCallback((items: Voucher[], s: VoucherSearch) => {
		let result = items;
		if (s.status === "active") {
			result = result.filter((v) => v.deleted_at === null);
		} else if (s.status === "archived") {
			result = result.filter((v) => v.deleted_at !== null);
		}
		if (s.q) {
			const q = s.q.toLowerCase();
			result = result.filter(
				(v) =>
					v.name.toLowerCase().includes(q) || v.code.toLowerCase().includes(q),
			);
		}
		if (s.active_status !== "all") {
			const isActive = s.active_status === "active";
			result = result.filter((v) => v.active_status === isActive);
		}

		return result;
	}, []);

	const { paginatedData, pageCount } = useClientPaginatedFilter(
		allVouchers as Voucher[],
		search,
		filterVouchers,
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
			openPreviewModal: (voucher: Voucher) => {
				open({
					title: "Voucher Ticket Preview",
					description: `Preview for "${voucher.name}"`,
					size: "sm",
					Content: VoucherPreviewModal,
					payload: {
						voucher,
					},
				});
			},
			openDistributeToAllConfirm: (voucher: Voucher) => {
				open({
					title: "Distribute Voucher to All?",
					description: `This will assign "${voucher.name}" to EVERY customer in your restaurant database. Proceed?`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "default",
						confirmLabel: "Distribute Now",
						onConfirm: async () => {
							const result = await distributeVoucherToAllFn({
								data: { restaurantId: publicId, id: voucher.public_id },
							});
							if (result.success) {
								toast.success(
									result.message || "Distribution started successfully",
								);
								queryClient.invalidateQueries({
									queryKey: ["customers", "vouchers", publicId],
								});
								close();
							} else {
								toast.error(result.message || "Failed to distribute voucher");
							}
						},
					},
				});
			},
			openDistributeAllToAllConfirm: () => {
				open({
					title: "Distribute ALL Active Vouchers to All Customers?",
					description:
						"This will assign EVERY active (non-archived) voucher to EVERY customer. This action might send multiple notifications to customers. Proceed?",
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Distribute All",
						onConfirm: async () => {
							const result = await distributeAllVouchersToAllFn({
								data: { restaurantId: publicId },
							});
							if (result.success) {
								toast.success(
									result.message || "Bulk distribution started successfully",
								);
								queryClient.invalidateQueries({
									queryKey: ["customers", "vouchers", publicId],
								});
								close();
							} else {
								toast.error(
									result.message || "Failed to start bulk distribution",
								);
							}
						},
					},
				});
			},
			openScanModal: () => {
				open({
					title: "Scan Voucher",
					description: "Scan the customer's QR code to redeem.",
					size: "sm",
					Content: ScanVoucherForm,
					payload: {
						restaurantId: publicId,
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
		[open, close, publicId, queryClient],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Vouchers", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<VouchersActionsProvider
			value={{
				...voucherActions,
				permissions: {
					canCreateVouchers: permissions.canCreateVouchers,
					canEditVouchers: permissions.canEditVouchers,
					canArchiveVouchers: permissions.canArchiveVouchers,
					canForceDeleteVouchers: permissions.canForceDeleteVouchers,
					canRedeemVouchers: permissions.canRedeemVouchers,
				},
			}}
		>
			<div className="space-y-6">
				<VouchersHeader />
				<VouchersTable
					data={paginatedData}
					search={search}
					pageCount={pageCount}
				/>
			</div>

			{/* Floating Action Button for Scan */}
			{permissions.canRedeemVouchers && (
				<Button
					aria-label="Scan Voucher"
					className="fixed bottom-6 right-6 h-16 w-16 rounded-xl p-2 shadow-2xl transition-transform hover:scale-110 active:scale-95 z-50"
					onClick={voucherActions.openScanModal}
				>
					<QrCode className="size-10" />
					<span className="sr-only">Scan Voucher</span>
				</Button>
			)}
		</VouchersActionsProvider>
	);
}
