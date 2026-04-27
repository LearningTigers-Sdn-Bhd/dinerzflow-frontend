import { createServerFn } from "@tanstack/react-start";
import type {
	ReservationConfigFormOutput,
	ReservationFeatureConfig,
} from "@/server/api/table-reservations/schema";
import { apiRequest } from "@/server/lib/api-client";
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

			const result = await apiRequest.get<Restaurant[]>(
				`${getApiBaseUrl()}/api/v2/restaurants?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);

			return {
				data: (result.data ?? []).map((restaurant) =>
					restaurantSchema.parse(restaurant),
				),
				meta: result.meta as PaginationMeta,
			};
		},
	);

export const getRestaurantFn = createServerFn({ method: "GET" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ data: Restaurant }> => {
		const result = await apiRequest.get<Restaurant>(
			`${getApiBaseUrl()}/api/v2/restaurants/${id}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);

		return {
			data: restaurantSchema.parse(result.data),
		};
	});

export const getPublicRestaurantFn = createServerFn({ method: "GET" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ data: Restaurant }> => {
		const result = await apiRequest.get<Restaurant>(
			`${getApiBaseUrl()}/api/v2/public/api-docs/restaurants/${id}`,
			{
				headers: getJsonHeaders(),
			},
		);
		return { data: result.data };
	});

export const createRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Restaurant }> => {
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();
		const result = await apiRequest.post<Restaurant>(
			`${getApiBaseUrl()}/api/v2/restaurants`,
			{
				headers,
				body: formData,
			},
		);
		return { data: result.data };
	});

export const updateRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Restaurant }> => {
		const id = formData.get("id") as string;
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();
		const result = await apiRequest.patch<Restaurant>(
			`${getApiBaseUrl()}/api/v2/restaurants/${id}`,
			{
				headers,
				body: formData,
			},
		);
		return { data: result.data };
	});

export const getRestaurantFeatureFn = createServerFn({ method: "GET" })
	.inputValidator(
		(data: { restaurantId: string; feature: RestaurantFeatureName }) => data,
	)
	.handler(async ({ data }): Promise<RestaurantFeatureResponse> => {
		const result = await apiRequest.get<RestaurantFeatureDetail>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/features/${data.feature}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);

		return {
			data: restaurantFeatureDetailSchema.parse(result.data),
		};
	});

export const getRestaurantFeaturesFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data: restaurantId }): Promise<RestaurantFeaturesResponse> => {
			const result = await apiRequest.get<
				Array<{ feature: RestaurantFeatureName; enabled: boolean }>
			>(`${getApiBaseUrl()}/api/v2/restaurants/${restaurantId}/features`, {
				headers: getAuthJsonHeaders(),
			});
			return { data: result.data };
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
		const result = await apiRequest.put<RestaurantFeatureDetail>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/features/${data.feature}`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					config: data.config || {},
				},
			},
		);

		return {
			data: restaurantFeatureDetailSchema.parse(result.data),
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
		const result = await apiRequest.put<RestaurantFeatureDetail>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/features/${data.feature}`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					config: data.config,
				},
			},
		);

		return {
			data: restaurantFeatureDetailSchema.parse(result.data),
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
		const result = await apiRequest.delete<RestaurantFeatureDetail>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/features/${data.feature}${suffix}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);

		return {
			data: restaurantFeatureDetailSchema.parse(result.data),
		};
	});

export const archiveRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		await apiRequest.delete(`${getApiBaseUrl()}/api/v2/restaurants/${id}`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});

export const restoreRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		await apiRequest.patch(`${getApiBaseUrl()}/api/v2/restaurants/${id}`, {
			headers: getAuthJsonHeaders(),
			json: { lifecycle_state: "active" },
		});
		return { success: true };
	});

export const forceDeleteRestaurantFn = createServerFn({ method: "POST" })
	.inputValidator((id: string) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		await apiRequest.post(`${getApiBaseUrl()}/api/v2/restaurants/${id}/purge`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});

export const bulkArchiveRestaurantsFn = createServerFn({ method: "POST" })
	.inputValidator((ids: string[]) => ids)
	.handler(
		async ({ data: ids }): Promise<{ success: boolean; message: string }> => {
			await apiRequest.patch(
				`${getApiBaseUrl()}/api/v2/restaurants/bulk/lifecycle`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids, lifecycle_state: "archived" },
				},
			);
			return { success: true, message: "Restaurants archived" };
		},
	);

export const bulkRestoreRestaurantsFn = createServerFn({ method: "POST" })
	.inputValidator((ids: string[]) => ids)
	.handler(
		async ({ data: ids }): Promise<{ success: boolean; message: string }> => {
			await apiRequest.patch(
				`${getApiBaseUrl()}/api/v2/restaurants/bulk/lifecycle`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids, lifecycle_state: "active" },
				},
			);
			return { success: true, message: "Restaurants restored" };
		},
	);

export const bulkForceDeleteRestaurantsFn = createServerFn({ method: "POST" })
	.inputValidator((ids: string[]) => ids)
	.handler(
		async ({ data: ids }): Promise<{ success: boolean; message: string }> => {
			await apiRequest.post(
				`${getApiBaseUrl()}/api/v2/restaurants/bulk/purge`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids },
				},
			);
			return { success: true, message: "Restaurants purged" };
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
 * Sends a PATCH to /api/v2/tables/management/reservation-settings
 */
export const updateReservationConfigFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; config: ReservationConfigFormOutput }) =>
			data,
	)
	.handler(async ({ data }): Promise<UpdateConfigResponse> => {
		const result = await apiRequest.patch<{
			id: number;
			config: ReservationFeatureConfig;
		}>(`${getApiBaseUrl()}/api/v2/tables/management/reservation-settings`, {
			headers: getAuthJsonHeaders(),
			json: {
				restaurant_id: data.restaurantId,
				config: data.config,
			},
		});
		return { data: result.data };
	});
