import { createFeatureContext } from "@/lib/create-feature-context";
import type { RestaurantRecommendation } from "@/server/api/restaurant-recommendations/schema";

export type RecommendationsActionsContextValue = {
	openCreateModal: () => void;
	openEditModal: (recommendation: RestaurantRecommendation) => void;
	openDeleteModal: (recommendation: RestaurantRecommendation) => void;
};

export const [useRecommendationsActions, RecommendationsActionsProvider] =
	createFeatureContext<RecommendationsActionsContextValue>(
		"RecommendationsActions",
	);
