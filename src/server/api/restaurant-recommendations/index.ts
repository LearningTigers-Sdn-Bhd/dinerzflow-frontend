import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import {
	createRestaurantRecommendationFn,
	deleteRestaurantRecommendationFn,
	getRestaurantRecommendationsFn,
	reorderRestaurantRecommendationsFn,
	updateRestaurantRecommendationFn,
} from "./functions";
import type { RestaurantRecommendation } from "./schema";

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
		mutationFn: (formData: FormData) => {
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
		mutationFn: (formData: FormData) => {
			return updateRestaurantRecommendationFn({ data: formData });
		},
		onSuccess: (_, formData) => {
			const publicId = formData.get("public_id") as string;
			queryClient.invalidateQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});
			if (publicId) {
				queryClient.invalidateQueries({
					queryKey: restaurantRecommendationKeys.detail(publicId),
				});
			}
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

export function useReorderRestaurantRecommendations(restaurantId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (orderedPublicIds: string[]) =>
			reorderRestaurantRecommendationsFn({
				data: { restaurantId, orderedPublicIds },
			}),
		onMutate: async (orderedPublicIds) => {
			await queryClient.cancelQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});

			const previousRecommendations = queryClient.getQueryData<
				RestaurantRecommendation[]
			>(restaurantRecommendationKeys.lists(restaurantId));

			if (previousRecommendations) {
				const recommendationMap = new Map(
					previousRecommendations.map((recommendation) => [
						recommendation.public_id,
						recommendation,
					]),
				);

				const reordered = orderedPublicIds
					.map((publicId, index) => {
						const recommendation = recommendationMap.get(publicId);
						if (!recommendation) return null;
						return {
							...recommendation,
							send_order: index + 1,
						};
					})
					.filter(
						(recommendation): recommendation is RestaurantRecommendation =>
							recommendation !== null,
					);

				queryClient.setQueryData(
					restaurantRecommendationKeys.lists(restaurantId),
					reordered,
				);
			}

			return { previousRecommendations };
		},
		onError: (_error, _orderedPublicIds, context) => {
			if (context?.previousRecommendations) {
				queryClient.setQueryData(
					restaurantRecommendationKeys.lists(restaurantId),
					context.previousRecommendations,
				);
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});
		},
	});
}
