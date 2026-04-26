import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type {
	VoucherBatch,
	VoucherBatchDetail,
	VoucherBatchSearch,
} from "./schema";

export const getVoucherBatchesFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { restaurantPublicId: string; search: VoucherBatchSearch }) => d,
	)
	.handler(
		async ({
			data,
		}): Promise<{ data: VoucherBatch[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			searchParams.append("restaurant_id", data.restaurantPublicId);
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined) searchParams.append(key, String(value));
			}

			const result = await apiRequest.get<VoucherBatch[]>(
				`${getApiBaseUrl()}/api/v2/vouchers/batches`,
				{
					headers: getAuthJsonHeaders(),
					searchParams,
				},
			);

			return {
				data: result.data ?? [],
				meta: result.meta as PaginationMeta,
			};
		},
	);

export const getVoucherBatchDetailFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantPublicId: string; publicId: string }) => d)
	.handler(async ({ data }): Promise<{ data: VoucherBatchDetail }> => {
		const result = await apiRequest.get<VoucherBatchDetail>(
			`${getApiBaseUrl()}/api/v2/vouchers/batches/${data.publicId}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { data: result.data };
	});

export const resendVoucherBatchFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantPublicId: string; publicId: string }) => d)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.post<{ resent: boolean; id: string }>(
			`${getApiBaseUrl()}/api/v2/vouchers/batches/${data.publicId}/resends`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { success: true, message: "Batch resent" };
	});

export const bulkResendVoucherBatchesFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantPublicId: string; ids: string[] }) => d)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.post<unknown[]>(
			`${getApiBaseUrl()}/api/v2/vouchers/batches/bulk-resends`,
			{
				json: { ids: data.ids },
				headers: getAuthJsonHeaders(),
			},
		);
		return { success: true, message: "Batches resent" };
	});
