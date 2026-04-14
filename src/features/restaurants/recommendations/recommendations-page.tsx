import type { RestaurantRecommendation } from "@/server/api/restaurant-recommendations/schema";
import { RecommendationsGrid } from "./recommendations-grid";
import { RecommendationsHeader } from "./recommendations-header";

interface RecommendationsPageProps {
	recommendations: RestaurantRecommendation[];
}

export function RecommendationsPage({
	recommendations,
}: RecommendationsPageProps) {
	return (
		<div className="container py-6">
			<RecommendationsHeader />
			<RecommendationsGrid recommendations={recommendations} />
		</div>
	);
}
