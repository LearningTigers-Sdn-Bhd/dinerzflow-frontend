import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type {
	Customer,
	CustomerExport,
	CustomerForField,
	CustomerFormOutput,
	CustomerImportAction,
	CustomerImportResponse,
	CustomerImportValidation,
	CustomerLoyaltyPoints,
	CustomerReviewItem,
	CustomerSearch,
} from "./schema";

export const validateImportCustomersFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: unknown) => data as FormData)
	.handler(
		async ({ data }: { data: FormData }): Promise<CustomerImportValidation> => {
			const headers = getAuthJsonHeaders();
			delete headers["Content-Type"];

			const result = await apiRequest.post<CustomerImportValidation>(
				`${getApiBaseUrl()}/api/v2/spreadsheet/customer-imports/validations`,
				{
					headers,
					body: data,
				},
			);
			return result.data;
		},
	);

export const importCustomersFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; data: CustomerImportAction }) => d,
	)
	.handler(async ({ data }): Promise<CustomerImportResponse> => {
		const result = await apiRequest.post<CustomerImportResponse>(
			`${getApiBaseUrl()}/api/v2/spreadsheet/customer-imports`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					...data.data,
					restaurant_id: data.restaurantId,
				},
			},
		);
		return result.data;
	});

export const getCustomerExportsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(async ({ data }): Promise<{ data: CustomerExport[] }> => {
		const result = await apiRequest.get<CustomerExport[]>(
			`${getApiBaseUrl()}/api/v2/spreadsheet/customer-exports`,
			{
				headers: getAuthJsonHeaders(),
				searchParams: { restaurant_id: data.restaurantId },
			},
		);
		return { data: result.data };
	});

export const createCustomerExportFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; format?: string }) => d)
	.handler(async ({ data }) => {
		const result = await apiRequest.post<Blob>(
			`${getApiBaseUrl()}/api/v2/spreadsheet/customer-exports`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					restaurant_id: data.restaurantId,
					format: data.format || "xlsx",
				},
			},
		);

		const blob = await result.response.blob();
		return new Response(blob, {
			headers: {
				"Content-Type":
					result.response.headers.get("Content-Type") ||
					"application/octet-stream",
				"Content-Disposition":
					result.response.headers.get("Content-Disposition") || "attachment",
			},
		});
	});

export const getCustomerExportFileFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { restaurantId: string; exportId: number; format?: string }) => d,
	)
	.handler(async ({ data }) => {
		const result = await apiRequest.get<Blob>(
			`${getApiBaseUrl()}/api/v2/spreadsheet/customer-exports/${data.exportId}`,
			{
				headers: getAuthJsonHeaders(),
				searchParams: {
					restaurant_id: data.restaurantId,
					format: data.format || "xlsx",
				},
			},
		);

		const blob = await result.response.blob();
		return new Response(blob, {
			headers: {
				"Content-Type":
					result.response.headers.get("Content-Type") ||
					"application/octet-stream",
				"Content-Disposition":
					result.response.headers.get("Content-Disposition") || "attachment",
			},
		});
	});

export const getCustomersFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; search: CustomerSearch }) => d)
	.handler(
		async ({ data }): Promise<{ data: Customer[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			searchParams.append("restaurant_id", data.restaurantId);
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined && value !== null)
					searchParams.append(key, String(value));
			}

			const result = await apiRequest.get<Customer[]>(
				`${getApiBaseUrl()}/api/v2/customers`,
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

export const getCustomerFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ data: Customer }> => {
		const result = await apiRequest.get<Customer>(
			`${getApiBaseUrl()}/api/v2/customers/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { data: result.data };
	});

export const getForCustomerFieldFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; q?: string }) => d)
	.handler(async ({ data }): Promise<{ data: CustomerForField[] }> => {
		const searchParams = new URLSearchParams();
		searchParams.append("restaurant_id", data.restaurantId);
		searchParams.append("form_only", "true");
		if (data.q) {
			searchParams.append("q", data.q);
		}

		const result = await apiRequest.get<CustomerForField[]>(
			`${getApiBaseUrl()}/api/v2/customers`,
			{
				headers: getAuthJsonHeaders(),
				searchParams,
			},
		);

		return { data: result.data ?? [] };
	});

export const createCustomerFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; values: CustomerFormOutput }) => data,
	)
	.handler(async ({ data }): Promise<{ data: Customer }> => {
		const result = await apiRequest.post<Customer>(
			`${getApiBaseUrl()}/api/v2/customers`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					customer: data.values,
					restaurant_id: data.restaurantId,
				},
			},
		);
		return { data: result.data };
	});

export const updateCustomerFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; id: string; values: CustomerFormOutput }) =>
			data,
	)
	.handler(async ({ data }): Promise<{ data: Customer }> => {
		const result = await apiRequest.patch<Customer>(
			`${getApiBaseUrl()}/api/v2/customers/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
				json: { customer: data.values },
			},
		);
		return { data: result.data };
	});

export const archiveCustomerFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.delete(`${getApiBaseUrl()}/api/v2/customers/${data.id}`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});

export const restoreCustomerFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/customers/bulk/lifecycle`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					ids: [data.id],
					lifecycle_state: "active",
				},
			},
		);
		return { success: true };
	});

export const forceDeleteCustomerFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.post(
			`${getApiBaseUrl()}/api/v2/customers/${data.id}/purge`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { success: true };
	});

export const bulkArchiveCustomersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/customers/bulk/lifecycle`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					ids: data.ids,
					lifecycle_state: "archived",
				},
			},
		);
		return { success: true, message: "Customers archived" };
	});

export const bulkRestoreCustomersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/customers/bulk/lifecycle`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					ids: data.ids,
					lifecycle_state: "active",
				},
			},
		);
		return { success: true, message: "Customers restored" };
	});

export const bulkForceDeleteCustomersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.post(`${getApiBaseUrl()}/api/v2/customers/bulk/purge`, {
			headers: getAuthJsonHeaders(),
			json: { ids: data.ids },
		});
		return { success: true, message: "Customers purged" };
	});

export const getCustomerReviewsFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; customerId: string }) => data)
	.handler(async ({ data }): Promise<{ data: CustomerReviewItem[] }> => {
		const result = await apiRequest.get<CustomerReviewItem[]>(
			`${getApiBaseUrl()}/api/v2/customers/${data.customerId}/reviews`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { data: result.data ?? [] };
	});

export const getCustomerReviewFn = createServerFn({ method: "GET" })
	.inputValidator(
		(data: { restaurantId: string; customerId: string; reviewId: string }) =>
			data,
	)
	.handler(async ({ data }): Promise<{ data: CustomerReviewItem }> => {
		const result = await apiRequest.get<CustomerReviewItem>(
			`${getApiBaseUrl()}/api/v2/customers/${data.customerId}/reviews/${data.reviewId}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { data: result.data };
	});

export const getCustomerLoyaltyPointsFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; customerId: string }) => data)
	.handler(async ({ data }): Promise<{ data: CustomerLoyaltyPoints }> => {
		const result = await apiRequest.get<CustomerLoyaltyPoints>(
			`${getApiBaseUrl()}/api/v2/customers/${data.customerId}/loyalty-points`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { data: result.data };
	});
