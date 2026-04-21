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
	type RestaurantFeatureDetail,
	type RestaurantFeatureName,
	type RestaurantMutationOutput,
	type RestaurantSearch,
	restaurantFeatureDetailSchema,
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
	values: RestaurantMutationOutput,
): FormData {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) {
		if (value !== undefined && value !== null) {
			formData.append(`restaurant[${key}]`, String(value));
		}
	}
	return formData;
}

type RestaurantFeatureResponse = {
	data: RestaurantFeatureDetail;
};

type RestaurantFeaturesResponse = {
	data: Array<{ feature: RestaurantFeatureName; enabled: boolean }>;
};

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

export const getRestaurantFeatureFn = createServerFn({ method: "GET" })
	.inputValidator(
		(data: { restaurantId: string; feature: RestaurantFeatureName }) => data,
	)
	.handler(async ({ data }): Promise<RestaurantFeatureResponse> => {
		const response = await ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/features/${data.feature}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json<RestaurantFeatureResponse>();

		return {
			data: restaurantFeatureDetailSchema.parse(response.data),
		};
	});

export const getRestaurantFeaturesFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data: restaurantId }): Promise<RestaurantFeaturesResponse> => {
			return ky
				.get(`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/features`, {
					headers: getAuthJsonHeaders(),
				})
				.json<RestaurantFeaturesResponse>();
		},
	);

export const createRestaurantFeatureFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			restaurantId: string;
			feature: RestaurantFeatureName;
			config?: Record<string, unknown>;
		}) => data,
	)
	.handler(async ({ data }): Promise<RestaurantFeatureResponse> => {
		const response = await ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/features`,
				{
					headers: getAuthJsonHeaders(),
					json: {
						feature: {
							feature: data.feature,
							...(data.config ? { config: data.config } : {}),
						},
					},
				},
			)
			.json<RestaurantFeatureResponse>();

		return {
			data: restaurantFeatureDetailSchema.parse(response.data),
		};
	});

export const updateRestaurantFeatureFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			restaurantId: string;
			feature: RestaurantFeatureName;
			config: Record<string, unknown>;
		}) => data,
	)
	.handler(async ({ data }): Promise<RestaurantFeatureResponse> => {
		const response = await ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/features/${data.feature}`,
				{
					headers: getAuthJsonHeaders(),
					json: {
						feature: {
							config: data.config,
						},
					},
				},
			)
			.json<RestaurantFeatureResponse>();

		return {
			data: restaurantFeatureDetailSchema.parse(response.data),
		};
	});

export const disableRestaurantFeatureFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			restaurantId: string;
			feature: RestaurantFeatureName;
			wipe?: boolean;
		}) => data,
	)
	.handler(async ({ data }): Promise<RestaurantFeatureResponse> => {
		const searchParams = new URLSearchParams();
		if (data.wipe) searchParams.set("wipe", "true");

		const suffix = searchParams.size > 0 ? `?${searchParams}` : "";
		const response = await ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/features/${data.feature}${suffix}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json<RestaurantFeatureResponse>();

		return {
			data: restaurantFeatureDetailSchema.parse(response.data),
		};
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
