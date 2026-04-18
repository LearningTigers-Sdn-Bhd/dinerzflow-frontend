import { createServerFn } from "@tanstack/react-start";
import type {
	ReservationConfigFormOutput,
	ReservationFeatureConfig,
} from "@/server/api/table-reservations/schema";
import ky from "@/server/lib/ky";
import {
	getApiBaseUrl,
	getAuthJsonHeaders,
	getJsonHeaders,
} from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import {
	type Restaurant,
	type RestaurantFormOutput,
	type RestaurantSearch,
	restaurantSchema,
} from "./schema";

type RestaurantsIndexRawResponse = {
	success?: boolean;
	data: Restaurant[];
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
	meta: RestaurantsIndexRawResponse["meta"],
): PaginationMeta {
	return {
		page: meta?.current_page ?? meta?.page ?? 1,
		totalPages: meta?.total_pages ?? meta?.totalPages ?? 1,
		total: meta?.total_count ?? meta?.total ?? 0,
		limit: meta?.per_page ?? meta?.limit ?? 10,
	};
}

export function buildRestaurantFormData(
	values: RestaurantFormOutput,
): FormData {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) {
		if (value !== undefined && value !== null) {
			formData.append(`restaurant[${key}]`, String(value));
		}
	}
	return formData;
}

export const getRestaurantsFn = createServerFn({ method: "GET" })
	.inputValidator((d: RestaurantSearch) => d)
	.handler(
		async ({ data }): Promise<{ data: Restaurant[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			for (const [key, value] of Object.entries(data)) {
				if (value !== undefined) searchParams.append(key, String(value));
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/restaurants?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<RestaurantsIndexRawResponse>();

			return {
				data: (raw.data ?? []).map((restaurant) =>
					restaurantSchema.parse(restaurant),
				),
				meta: normalizePaginationMeta(raw.meta),
			};
		},
	);

export const getRestaurantFn = createServerFn({ method: "GET" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ data: Restaurant }> => {
		const response = await ky
			.get(`${getApiBaseUrl()}/api/v1/restaurants/${id}`, {
				headers: getAuthJsonHeaders(),
			})
			.json<{ data: Restaurant }>();

		return {
			data: restaurantSchema.parse(response.data),
		};
	});

export const getPublicRestaurantFn = createServerFn({ method: "GET" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ data: Restaurant }> => {
		return ky
			.get(`${getApiBaseUrl()}/api/v1/apidocs/restaurants/${id}`, {
				headers: getJsonHeaders(),
			})
			.json();
	});

export const createRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Restaurant }> => {
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();
		return ky
			.post(`${getApiBaseUrl()}/api/v1/restaurants`, {
				headers,
				body: formData,
			})
			.json();
	});

export const updateRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Restaurant }> => {
		const id = formData.get("id") as string;
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();
		return ky
			.patch(`${getApiBaseUrl()}/api/v1/restaurants/${id}`, {
				headers,
				body: formData,
			})
			.json();
	});

export const archiveRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.delete(`${getApiBaseUrl()}/api/v1/restaurants/${id}`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});

export const restoreRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.patch(`${getApiBaseUrl()}/api/v1/restaurants/${id}/restore`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});

export const forceDeleteRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.delete(`${getApiBaseUrl()}/api/v1/restaurants/${id}/force_delete`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});

export const bulkArchiveRestaurantsFn = createServerFn({ method: "POST" })
	.inputValidator((ids: string[]) => ids)
	.handler(
		async ({ data: ids }): Promise<{ success: boolean; message: string }> => {
			return ky
				.post(`${getApiBaseUrl()}/api/v1/restaurants/bulk_archive`, {
					headers: getAuthJsonHeaders(),
					json: { ids },
				})
				.json();
		},
	);

export const bulkRestoreRestaurantsFn = createServerFn({ method: "POST" })
	.inputValidator((ids: string[]) => ids)
	.handler(
		async ({ data: ids }): Promise<{ success: boolean; message: string }> => {
			return ky
				.post(`${getApiBaseUrl()}/api/v1/restaurants/bulk_restore`, {
					headers: getAuthJsonHeaders(),
					json: { ids },
				})
				.json();
		},
	);

export const bulkForceDeleteRestaurantsFn = createServerFn({ method: "POST" })
	.inputValidator((ids: string[]) => ids)
	.handler(
		async ({ data: ids }): Promise<{ success: boolean; message: string }> => {
			return ky
				.delete(`${getApiBaseUrl()}/api/v1/restaurants/bulk_force_delete`, {
					headers: getAuthJsonHeaders(),
					json: { ids },
				})
				.json();
		},
	);

export interface UpdateConfigResponse {
	data: {
		id: number;
		config: ReservationFeatureConfig;
	};
}

/**
 * Update the config for the table_reservation feature of a restaurant.
 * Sends a PATCH to /api/v1/restaurants/:id/reservations/config
 */
export const updateReservationConfigFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; config: ReservationConfigFormOutput }) =>
			data,
	)
	.handler(async ({ data }): Promise<UpdateConfigResponse> => {
		const { restaurantId, config } = data;
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/reservations/config`,
				{
					headers: getAuthJsonHeaders(),
					json: {
						table_reservation_config: { config },
					},
				},
			)
			.json();
	});
