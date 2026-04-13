import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type {
	VoucherBatch,
	VoucherBatchDetail,
	VoucherBatchSearch,
} from "./schema";

type VoucherBatchesRawResponse = {
	success?: boolean;
	data: VoucherBatch[];
	meta?: {
		current_page?: number;
		total_pages?: number;
		total_count?: number;
		per_page?: number;
		page?: number;
		totalPages?: number;
		total?: number;
		limit?: number;
	};
};

function normalizePaginationMeta(
	meta: VoucherBatchesRawResponse["meta"],
): PaginationMeta {
	return {
		page: meta?.current_page ?? meta?.page ?? 1,
		totalPages: meta?.total_pages ?? meta?.totalPages ?? 1,
		total: meta?.total_count ?? meta?.total ?? 0,
		limit: meta?.per_page ?? meta?.limit ?? 10,
	};
}

export const getVoucherBatchesFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { restaurantPublicId: string; search: VoucherBatchSearch }) => d,
	)
	.handler(
		async ({
			data,
		}): Promise<{ data: VoucherBatch[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined) searchParams.append(key, String(value));
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantPublicId}/vouchers/voucher_batches?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<VoucherBatchesRawResponse>();

			return {
				data: raw.data ?? [],
				meta: normalizePaginationMeta(raw.meta),
			};
		},
	);

export const getVoucherBatchDetailFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantPublicId: string; publicId: string }) => d)
	.handler(async ({ data }): Promise<{ data: VoucherBatchDetail }> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantPublicId}/vouchers/voucher_batches/${data.publicId}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		const raw = await response.json<{
			success: boolean;
			data: VoucherBatchDetail;
		}>();
		return { data: raw.data };
	});

export const resendVoucherBatchFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantPublicId: string; publicId: string }) => d)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		const response = await ky.post(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantPublicId}/vouchers/voucher_batches/${data.publicId}/resend`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return response.json();
	});

export const bulkResendVoucherBatchesFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantPublicId: string; ids: string[] }) => d)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		const response = await ky.post(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantPublicId}/vouchers/voucher_batches/bulk_resend`,
			{
				json: { ids: data.ids },
				headers: getAuthJsonHeaders(),
			},
		);
		return response.json();
	});
