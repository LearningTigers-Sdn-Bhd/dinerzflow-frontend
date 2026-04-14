import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import {
	createRestaurantRecommendationFn,
	deleteRestaurantRecommendationFn,
	getRestaurantRecommendationsFn,
	updateRestaurantRecommendationFn,
} from "./functions";
import type { RestaurantRecommendationFormOutput } from "./schema";

export const restaurantRecommendationKeys = {
	all: ["restaurant-recommendations"] as const,
	lists: (restaurantId: string) =>
		[...restaurantRecommendationKeys.all, "list", restaurantId] as const,
	detail: (publicId: string) =>
		[...restaurantRecommendationKeys.all, "detail", publicId] as const,
};

export const restaurantRecommendationListQueryOptions = (
	restaurantId: string,
) =>
	queryOptions({
		queryKey: restaurantRecommendationKeys.lists(restaurantId),
		queryFn: async () => {
			const response = await getRestaurantRecommendationsFn({
				data: restaurantId,
			});
			return response.data;
		},
	});

export function useCreateRestaurantRecommendation(restaurantId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (values: RestaurantRecommendationFormOutput) => {
			const formData = new FormData();
			formData.append("restaurant_id", restaurantId);
			formData.append("recommendation[name]", values.name);
			formData.append("recommendation[media_type]", values.media_type);
			if (values.message) {
				formData.append("recommendation[message]", values.message);
			}
			if (values.image_token) {
				formData.append("recommendation[image_token]", values.image_token);
			}
			if (values.document) {
				formData.append("recommendation[document]", values.document);
			}
			return createRestaurantRecommendationFn({ data: formData });
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});
		},
	});
}

export function useUpdateRestaurantRecommendation(restaurantId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			publicId,
			values,
		}: {
			publicId: string;
			values: RestaurantRecommendationFormOutput;
		}) => {
			const formData = new FormData();
			formData.append("restaurant_id", restaurantId);
			formData.append("public_id", publicId);
			formData.append("recommendation[name]", values.name);
			formData.append("recommendation[media_type]", values.media_type);
			if (values.message) {
				formData.append("recommendation[message]", values.message);
			}
			if (values.image_token) {
				formData.append("recommendation[image_token]", values.image_token);
			}
			if (values.document) {
				formData.append("recommendation[document]", values.document);
			}
			return updateRestaurantRecommendationFn({ data: formData });
		},
		onSuccess: (_, { publicId }) => {
			queryClient.invalidateQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});
			queryClient.invalidateQueries({
				queryKey: restaurantRecommendationKeys.detail(publicId),
			});
		},
	});
}

export function useDeleteRestaurantRecommendation(restaurantId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (publicId: string) =>
			deleteRestaurantRecommendationFn({ data: { restaurantId, publicId } }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});
		},
	});
}
