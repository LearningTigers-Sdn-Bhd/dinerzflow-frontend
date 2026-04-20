import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type {
	Customer,
	CustomerForField,
	CustomerFormOutput,
	CustomerLoyaltyPoints,
	CustomerReviewItem,
	CustomerSearch,
} from "./schema";

type CustomersIndexRawResponse = {
	success?: boolean;
	data: Customer[];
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
	meta: CustomersIndexRawResponse["meta"],
): PaginationMeta {
	return {
		page: meta?.current_page ?? meta?.page ?? 1,
		totalPages: meta?.total_pages ?? meta?.totalPages ?? 1,
		total: meta?.total_count ?? meta?.total ?? 0,
		limit: meta?.per_page ?? meta?.limit ?? 10,
	};
}

export const getCustomersFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; search: CustomerSearch }) => d)
	.handler(
		async ({ data }): Promise<{ data: Customer[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined && value !== null)
					searchParams.append(key, String(value));
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<CustomersIndexRawResponse>();

			return {
				data: raw.data ?? [],
				meta: normalizePaginationMeta(raw.meta),
			};
		},
	);

export const getCustomerFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ data: Customer }> => {
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const getForCustomerFieldFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; q?: string }) => d)
	.handler(async ({ data }): Promise<{ data: CustomerForField[] }> => {
		const searchParams = new URLSearchParams();
		searchParams.append("formOnly", "true");
		if (data.q) {
			searchParams.append("q", data.q);
		}

		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers?${searchParams}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);

		const raw = await response.json<{ data: CustomerForField[] }>();
		return { data: raw.data ?? [] };
	});

export const createCustomerFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; values: CustomerFormOutput }) => data,
	)
	.handler(async ({ data }): Promise<{ data: Customer }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers`,
				{
					headers: getAuthJsonHeaders(),
					json: { customer: data.values },
				},
			)
			.json();
	});

export const updateCustomerFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; id: string; values: CustomerFormOutput }) =>
			data,
	)
	.handler(async ({ data }): Promise<{ data: Customer }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
					json: { customer: data.values },
				},
			)
			.json();
	});

export const archiveCustomerFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const restoreCustomerFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.id}/restore`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const forceDeleteCustomerFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.id}/force_delete`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const bulkArchiveCustomersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/bulk_archive`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const bulkRestoreCustomersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/bulk_restore`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const bulkForceDeleteCustomersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/bulk_force_delete`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const getCustomerReviewsFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; customerId: string }) => data)
	.handler(async ({ data }): Promise<{ data: CustomerReviewItem[] }> => {
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.customerId}/customer_reviews`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const getCustomerReviewFn = createServerFn({ method: "GET" })
	.inputValidator(
		(data: { restaurantId: string; customerId: string; reviewId: string }) =>
			data,
	)
	.handler(async ({ data }): Promise<{ data: CustomerReviewItem }> => {
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.customerId}/customer_reviews/${data.reviewId}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const getCustomerLoyaltyPointsFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; customerId: string }) => data)
	.handler(async ({ data }): Promise<{ data: CustomerLoyaltyPoints }> => {
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/${data.customerId}/customer_loyalty_points`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});
