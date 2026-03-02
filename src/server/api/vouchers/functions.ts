import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type { Voucher, VoucherFormOutput, VoucherSearch } from "./schema";

type VouchersIndexRawResponse = {
	success?: boolean;
	data: Voucher[];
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
	meta: VouchersIndexRawResponse["meta"],
): PaginationMeta {
	return {
		page: meta?.current_page ?? meta?.page ?? 1,
		totalPages: meta?.total_pages ?? meta?.totalPages ?? 1,
		total: meta?.total_count ?? meta?.total ?? 0,
		limit: meta?.per_page ?? meta?.limit ?? 10,
	};
}

export const getVouchersFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; search: VoucherSearch }) => d)
	.handler(
		async ({ data }): Promise<{ data: Voucher[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined) searchParams.append(key, String(value));
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<VouchersIndexRawResponse>();

			return {
				data: raw.data ?? [],
				meta: normalizePaginationMeta(raw.meta),
			};
		},
	);

export const getVoucherFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ data: Voucher }> => {
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const createVoucherFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; values: VoucherFormOutput }) => data,
	)
	.handler(async ({ data }): Promise<{ data: Voucher }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers`,
				{
					headers: getAuthJsonHeaders(),
					json: { voucher: data.values },
				},
			)
			.json();
	});

export const updateVoucherFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; id: string; values: VoucherFormOutput }) =>
			data,
	)
	.handler(async ({ data }): Promise<{ data: Voucher }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
					json: { voucher: data.values },
				},
			)
			.json();
	});

export const archiveVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const restoreVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}/restore`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const forceDeleteVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}/force_delete`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const bulkArchiveVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/bulk_archive`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const bulkRestoreVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/bulk_restore`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const bulkForceDeleteVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/bulk_force_delete`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});
