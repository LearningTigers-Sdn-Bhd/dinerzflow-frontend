import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type { Premise, PremiseFormValues, PremiseSearch } from "./schema";

type PremisesIndexRawResponse = {
	success?: boolean;
	data: Premise[];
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
	meta: PremisesIndexRawResponse["meta"],
): PaginationMeta {
	return {
		page: meta?.current_page ?? meta?.page ?? 1,
		totalPages: meta?.total_pages ?? meta?.totalPages ?? 1,
		total: meta?.total_count ?? meta?.total ?? 0,
		limit: meta?.per_page ?? meta?.limit ?? 10,
	};
}

export const getPremisesFn = createServerFn({ method: "GET" })
	.inputValidator((d: PremiseSearch) => d)
	.handler(
		async ({ data }): Promise<{ data: Premise[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			for (const [key, value] of Object.entries(data)) {
				if (value !== undefined) searchParams.append(key, String(value));
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/premises?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<PremisesIndexRawResponse>();

			return {
				data: raw.data,
				meta: normalizePaginationMeta(raw.meta),
			};
		},
	);

export const getPremiseFn = createServerFn({ method: "GET" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ data: Premise }> => {
		return ky
			.get(`${getApiBaseUrl()}/api/v1/premises/${id}`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});

export const createPremiseFn = createServerFn({ method: "POST" })
	.inputValidator((data: PremiseFormValues) => data)
	.handler(async ({ data }): Promise<{ data: Premise }> => {
		return ky
			.post(`${getApiBaseUrl()}/api/v1/premises`, {
				headers: getAuthJsonHeaders(),
				json: { premise: data },
			})
			.json();
	});

export const updatePremiseFn = createServerFn({ method: "POST" })
	.inputValidator((data: { id: string; values: PremiseFormValues }) => data)
	.handler(async ({ data }): Promise<{ data: Premise }> => {
		return ky
			.patch(`${getApiBaseUrl()}/api/v1/premises/${data.id}`, {
				headers: getAuthJsonHeaders(),
				json: { premise: data.values },
			})
			.json();
	});

export const archivePremiseFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.delete(`${getApiBaseUrl()}/api/v1/premises/${id}`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});

export const restorePremiseFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.patch(`${getApiBaseUrl()}/api/v1/premises/${id}/restore`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});

export const forceDeletePremiseFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.delete(`${getApiBaseUrl()}/api/v1/premises/${id}/force_delete`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});
