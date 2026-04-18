import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import {
	type RestaurantRecommendation,
	restaurantRecommendationSchema,
} from "./schema";

type ReorderRecommendationsInput = {
	restaurantId: string;
	orderedPublicIds: string[];
};

export const getRestaurantRecommendationsFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data: id }): Promise<{ data: RestaurantRecommendation[] }> => {
			const response = await ky
				.get(`${getApiBaseUrl()}/api/v1/restaurants/${id}/recommendations`, {
					headers: getAuthJsonHeaders(),
				})
				.json<{ data: RestaurantRecommendation[] }>();

			return {
				data: (response.data ?? []).map((r) =>
					restaurantRecommendationSchema.parse(r),
				),
			};
		},
	);

export const createRestaurantRecommendationFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data }): Promise<{ data: RestaurantRecommendation }> => {
		const restaurantId = data.get("restaurant_id") as string;
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

		const response = await ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/recommendations`,
				{
					headers,
					body: data,
				},
			)
			.json<{ data: RestaurantRecommendation }>();

		return {
			data: restaurantRecommendationSchema.parse(response.data),
		};
	});

export const updateRestaurantRecommendationFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: unknown) => data as FormData)
	.handler(
		async ({ data: formData }): Promise<{ data: RestaurantRecommendation }> => {
			const restaurantId = formData.get("restaurant_id") as string;
			const publicId = formData.get("public_id") as string;
			const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

			const response = await ky
				.patch(
					`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/recommendations/${publicId}`,
					{
						headers,
						body: formData,
					},
				)
				.json<{ data: RestaurantRecommendation }>();

			return {
				data: restaurantRecommendationSchema.parse(response.data),
			};
		},
	);

export const deleteRestaurantRecommendationFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: { restaurantId: string; publicId: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/recommendations/${data.publicId}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const reorderRestaurantRecommendationsFn = createServerFn({
	method: "POST",
})
	.inputValidator((data: ReorderRecommendationsInput) => data)
	.handler(async ({ data }): Promise<{ data: RestaurantRecommendation[] }> => {
		const response = await ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/recommendations/reorder`,
				{
					headers: getAuthJsonHeaders(),
					json: {
						ordered_public_ids: data.orderedPublicIds,
					},
				},
			)
			.json<{ data: RestaurantRecommendation[] }>();

		return {
			data: (response.data ?? []).map((recommendation) =>
				restaurantRecommendationSchema.parse(recommendation),
			),
		};
	});
