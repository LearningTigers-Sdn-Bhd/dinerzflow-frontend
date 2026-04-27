import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import {
	type RestaurantRecommendation,
	restaurantRecommendationSchema,
} from "./schema";

type ReorderRecommendationsInput = {
	restaurantId: string;
	orderedIds: string[];
};

export const getRestaurantRecommendationsFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data: id }): Promise<{ data: RestaurantRecommendation[] }> => {
			const result = await apiRequest.get<RestaurantRecommendation[]>(
				`${getApiBaseUrl()}/api/v2/recommendations`,
				{
					headers: getAuthJsonHeaders(),
					searchParams: { restaurant_id: id },
				},
			);

			return {
				data: (result.data ?? []).map((r) =>
					restaurantRecommendationSchema.parse(r),
				),
			};
		},
	);

export const createRestaurantRecommendationFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: unknown) => data as FormData)
	.handler(
		async ({ data: formData }): Promise<{ data: RestaurantRecommendation }> => {
			const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

			const result = await apiRequest.post<RestaurantRecommendation>(
				`${getApiBaseUrl()}/api/v2/recommendations`,
				{
					headers,
					body: formData,
				},
			);

			return {
				data: restaurantRecommendationSchema.parse(result.data),
			};
		},
	);

export const updateRestaurantRecommendationFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: unknown) => data as FormData)
	.handler(
		async ({ data: formData }): Promise<{ data: RestaurantRecommendation }> => {
			const id = formData.get("id") as string;
			const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

			const result = await apiRequest.patch<RestaurantRecommendation>(
				`${getApiBaseUrl()}/api/v2/recommendations/${id}`,
				{
					headers,
					body: formData,
				},
			);

			return {
				data: restaurantRecommendationSchema.parse(result.data),
			};
		},
	);

export const deleteRestaurantRecommendationFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.delete(
			`${getApiBaseUrl()}/api/v2/recommendations/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
				searchParams: { restaurant_id: data.restaurantId },
			},
		);
		return { success: true };
	});

export const reorderRestaurantRecommendationsFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: ReorderRecommendationsInput) => data)
	.handler(async ({ data }): Promise<{ data: RestaurantRecommendation[] }> => {
		const result = await apiRequest.patch<RestaurantRecommendation[]>(
			`${getApiBaseUrl()}/api/v2/recommendations/order`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					restaurant_id: data.restaurantId,
					ordered_public_ids: data.orderedIds,
				},
			},
		);

		return {
			data: (result.data ?? []).map((recommendation) =>
				restaurantRecommendationSchema.parse(recommendation),
			),
		};
	});
