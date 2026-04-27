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
	detail: (id: string) =>
		[...restaurantRecommendationKeys.all, "detail", id] as const,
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
			const id = formData.get("id") as string;
			queryClient.invalidateQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});
			if (id) {
				queryClient.invalidateQueries({
					queryKey: restaurantRecommendationKeys.detail(id),
				});
			}
		},
	});
}

export function useDeleteRestaurantRecommendation(restaurantId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			deleteRestaurantRecommendationFn({ data: { restaurantId, id } }),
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
		mutationFn: (orderedIds: string[]) =>
			reorderRestaurantRecommendationsFn({
				data: { restaurantId, orderedIds },
			}),
		onMutate: async (orderedIds) => {
			await queryClient.cancelQueries({
				queryKey: restaurantRecommendationKeys.lists(restaurantId),
			});

			const previousRecommendations = queryClient.getQueryData<
				RestaurantRecommendation[]
			>(restaurantRecommendationKeys.lists(restaurantId));

			if (previousRecommendations) {
				const recommendationMap = new Map(
					previousRecommendations.map((recommendation) => [
						recommendation.id,
						recommendation,
					]),
				);

				const reordered = orderedIds
					.map((id, index) => {
						const recommendation = recommendationMap.get(id);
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
		onError: (_error, _orderedIds, context) => {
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
