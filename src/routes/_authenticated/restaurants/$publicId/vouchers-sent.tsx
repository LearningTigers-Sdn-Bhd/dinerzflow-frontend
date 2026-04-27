import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	redirect,
	stripSearchParams,
} from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { VoucherBatchRecipientsModal } from "@/features/restaurants/voucher-batches/expanded-row/recipients-modal";
import { VoucherBatchesHeader } from "@/features/restaurants/voucher-batches/header";
import { VoucherBatchesActionsProvider } from "@/features/restaurants/voucher-batches/voucher-batches-actions-context";
import { VoucherBatchesTable } from "@/features/restaurants/voucher-batches/voucher-batches-table";
import { useVoucherPermissions } from "@/features/restaurants/vouchers/hooks/use-voucher-permissions";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";
import { voucherBatchListQueryOptions } from "@/server/api/voucher-batches";
import {
	bulkResendVoucherBatchesFn,
	resendVoucherBatchFn,
} from "@/server/api/voucher-batches/functions";
import { voucherBatchKeys } from "@/server/api/voucher-batches/index";
import {
	type VoucherBatch,
	voucherBatchSearchDefaults,
	voucherBatchSearchSchema,
} from "@/server/api/voucher-batches/schema";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/vouchers-sent",
)({
	validateSearch: zodValidator(voucherBatchSearchSchema),
	search: {
		middlewares: [stripSearchParams(voucherBatchSearchDefaults)],
	},
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps }) => {
		try {
			const restaurantResponse = await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);

			await context.queryClient.ensureQueryData(
				voucherBatchListQueryOptions(params.publicId, deps.search),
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
				title: `[Vouchers Sent] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: VouchersSentPageComponent,
});

function VouchersSentPageComponent() {
	const { publicId } = Route.useParams();
	const search = Route.useSearch();
	const { open, close } = useModal();
	const queryClient = useQueryClient();

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;
	const permissions = useVoucherPermissions(restaurant.id);

	// Basic check: if they can view vouchers, they can view sent vouchers
	if (!permissions.canViewVouchers) {
		throw redirect({
			to: "/restaurants/$publicId",
			params: { publicId },
		});
	}

	const { data: batchesResponse } = useSuspenseQuery(
		voucherBatchListQueryOptions(publicId, search),
	);
	const batches = batchesResponse.data ?? [];
	const pageCount = batchesResponse.meta?.totalPages ?? 1;

	const voucherActions = useMemo(
		() => ({
			openResendConfirm: (batch: VoucherBatch) => {
				open({
					title: "Resend Voucher Batch?",
					description: `Are you sure you want to resend this batch with ${batch.customer_count} recipients? This will send the vouchers again to all customers in this batch.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Resend Batch",
						onConfirm: async () => {
							const res = await resendVoucherBatchFn({
								data: {
									restaurantPublicId: publicId,
									publicId: batch.public_id,
								},
							});
							if (res.success) {
								toast.success(
									res.message || "Batch distribution resent successfully.",
								);
								queryClient.invalidateQueries({
									queryKey: voucherBatchKeys.lists(publicId),
								});
							} else {
								toast.error(res.message || "Failed to resend batch.");
							}
						},
					},
				});
			},
			openBulkResendConfirm: (ids: string[], onSuccess?: () => void) => {
				open({
					title: "Resend Selected Batches?",
					description: `Are you sure you want to resend ${ids.length} selected voucher batches? This will trigger distributions for all recipients in these batches.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						confirmLabel: "Resend Selected",
						onConfirm: async () => {
							const res = await bulkResendVoucherBatchesFn({
								data: { restaurantPublicId: publicId, ids },
							});
							if (res.success) {
								toast.success(
									res.message || "Batches distribution resent successfully.",
								);
								queryClient.invalidateQueries({
									queryKey: voucherBatchKeys.lists(publicId),
								});
								onSuccess?.();
								close();
							} else {
								toast.error(res.message || "Failed to resend batches.");
							}
						},
					},
				});
			},
			openRecipientsModal: (batch: VoucherBatch) => {
				open({
					title: "Batch Recipients",
					description: `Showing recipients for batch ${batch.public_id}`,
					size: "full",
					showCloseButton: true,
					Content: VoucherBatchRecipientsModal,
					payload: {
						batch,
						restaurantPublicId: publicId,
					},
				});
			},
		}),
		[open, close, publicId, queryClient],
	);

	const breadcrumbs = [
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Restaurants", link: "/restaurants" },
		{ label: restaurant.name, link: `/restaurants/${publicId}` },
		{ label: "Vouchers Sent", link: null },
	];
	useBreadcrumbs(breadcrumbs);

	return (
		<VoucherBatchesActionsProvider
			value={{
				...voucherActions,
				permissions: {
					canResendVoucherBatches: permissions.canResendVoucherBatches,
				},
			}}
		>
			<div className="space-y-6">
				<VoucherBatchesHeader />
				<VoucherBatchesTable
					restaurantPublicId={publicId}
					data={batches as VoucherBatch[]}
					search={search}
					pageCount={pageCount}
				/>
			</div>
		</VoucherBatchesActionsProvider>
	);
}
