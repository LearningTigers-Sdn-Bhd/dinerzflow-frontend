import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { RecommendationForm } from "@/features/restaurants/recommendations/recommendation-form";
import { RecommendationsActionsProvider } from "@/features/restaurants/recommendations/recommendations-actions-context";
import { RecommendationsPage } from "@/features/restaurants/recommendations/recommendations-page";
import { useModal } from "@/hooks/use-modal";
import {
	restaurantRecommendationListQueryOptions,
	useCreateRestaurantRecommendation,
	useDeleteRestaurantRecommendation,
	useUpdateRestaurantRecommendation,
} from "@/server/api/restaurant-recommendations";
import type {
	RestaurantRecommendation,
	RestaurantRecommendationFormOutput,
} from "@/server/api/restaurant-recommendations/schema";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/recommendations",
)({
	loader: ({ context: { queryClient }, params }) =>
		queryClient.ensureQueryData(
			restaurantRecommendationListQueryOptions(params.publicId),
		),
	component: RecommendationsRouteComponent,
});

function RecommendationsRouteComponent() {
	const { publicId } = Route.useParams();
	const { open, close } = useModal();

	const { data: recommendations } = useSuspenseQuery(
		restaurantRecommendationListQueryOptions(publicId),
	);

	const createMutation = useCreateRestaurantRecommendation(publicId);
	const updateMutation = useUpdateRestaurantRecommendation(publicId);
	const deleteMutation = useDeleteRestaurantRecommendation(publicId);

	const actions = useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Add Recommendation Media",
					description: "Upload an image or PDF document.",
					Content: RecommendationForm,
					payload: {
						onSubmit: async (values: RestaurantRecommendationFormOutput) => {
							await createMutation.mutateAsync(values);
							toast.success("Recommendation created successfully");
							close();
						},
					},
				});
			},
			openEditModal: (recommendation: RestaurantRecommendation) => {
				open({
					title: "Edit Recommendation",
					description: "Update details for this recommendation.",
					Content: RecommendationForm,
					payload: {
						initialData: recommendation,
						onSubmit: async (values: RestaurantRecommendationFormOutput) => {
							await updateMutation.mutateAsync({
								publicId: recommendation.public_id,
								values,
							});
							toast.success("Recommendation updated successfully");
							close();
						},
					},
				});
			},
			openDeleteModal: (recommendation: RestaurantRecommendation) => {
				open({
					title: "Delete Recommendation?",
					description: `Are you sure you want to delete "${recommendation.name}"? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Delete",
						onConfirm: async () => {
							await deleteMutation.mutateAsync(recommendation.public_id);
							toast.success("Recommendation deleted successfully");
						},
					},
				});
			},
		}),
		[open, close, createMutation, updateMutation, deleteMutation],
	);

	return (
		<RecommendationsActionsProvider value={actions}>
			<RecommendationsPage recommendations={recommendations} />
		</RecommendationsActionsProvider>
	);
}
