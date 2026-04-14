import { Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useRecommendationsActions } from "./recommendations-actions-context";

export function RecommendationsHeader() {
	const { openCreateModal } = useRecommendationsActions();

	return (
		<div className="pb-6">
			<Heading
				title="Recommendations"
				description="Manage images and PDF recommendations for this restaurant."
				icon={Star}
			>
				<Button onClick={openCreateModal} variant="headerPrimary">
					<Plus className="mr-2 h-4 w-4" />
					Add Media
				</Button>
			</Heading>
		</div>
	);
}
