import { Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useRecommendationsActions } from "./recommendations-actions-context";

export function RecommendationsHeader() {
	const { openCreateModal, permissions } = useRecommendationsActions();

	return (
		<Heading
			title="Recommendations"
			description="Manage images and PDF recommendations for this restaurant."
			icon={Star}
		>
			{permissions.canCreateRecommendations && (
				<Button onClick={openCreateModal} variant="headerPrimary">
					<Plus className="mr-2 h-4 w-4" />
					Add Media
				</Button>
			)}
		</Heading>
	);
}
