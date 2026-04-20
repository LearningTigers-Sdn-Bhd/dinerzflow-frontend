import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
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
			const restaurantId = data.get("restaurantId") as string;

			const headers = getAuthJsonHeaders();
			delete headers["Content-Type"];

			const response = await ky.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/customers/import_spreadsheets/validate`,
				{
					headers,
					body: data, // Pass the FormData directly to ky
				},
			);
			return response.json();
		},
	);

export const importCustomersFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; data: CustomerImportAction }) => d,
	)
	.handler(async ({ data }): Promise<CustomerImportResponse> => {
		const response = await ky.post(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/import_spreadsheets`,
			{
				headers: getAuthJsonHeaders(),
				json: data.data,
			},
		);
		return response.json();
	});

export const getCustomerExportsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(async ({ data }): Promise<{ data: CustomerExport[] }> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/export_spreadsheets`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return response.json();
	});

export const createCustomerExportFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; format?: string }) => d)
	.handler(async ({ data }) => {
		const response = await ky.post(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/export_spreadsheets`,
			{
				headers: getAuthJsonHeaders(),
				json: { format: data.format || "xlsx" },
			},
		);

		const blob = await response.blob();
		return new Response(blob, {
			headers: {
				"Content-Type":
					response.headers.get("Content-Type") || "application/octet-stream",
				"Content-Disposition":
					response.headers.get("Content-Disposition") || "attachment",
			},
		});
	});

export const getCustomerExportFileFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { restaurantId: string; exportId: number; format?: string }) => d,
	)
	.handler(async ({ data }) => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/customers/export_spreadsheets/${data.exportId}?format=${data.format || "xlsx"}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);

		const blob = await response.blob();
		return new Response(blob, {
			headers: {
				"Content-Type":
					response.headers.get("Content-Type") || "application/octet-stream",
				"Content-Disposition":
					response.headers.get("Content-Disposition") || "attachment",
			},
		});
	});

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
