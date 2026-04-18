import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { RecommendationForm } from "@/features/restaurants/recommendations/recommendation-form";
import { RecommendationsActionsProvider } from "@/features/restaurants/recommendations/recommendations-actions-context";
import { RecommendationsPage } from "@/features/restaurants/recommendations/recommendations-page";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import {
	restaurantRecommendationListQueryOptions,
	useCreateRestaurantRecommendation,
	useDeleteRestaurantRecommendation,
	useReorderRestaurantRecommendations,
	useUpdateRestaurantRecommendation,
} from "@/server/api/restaurant-recommendations";
import type { RestaurantRecommendation } from "@/server/api/restaurant-recommendations/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/recommendations",
)({
	loader: async ({ context: { queryClient }, params }) => {
		try {
			const [recommendations, restaurant] = await Promise.all([
				queryClient.ensureQueryData(
					restaurantRecommendationListQueryOptions(params.publicId),
				),
				queryClient.ensureQueryData(restaurantQueryOptions(params.publicId)),
			]);

			return {
				recommendations,
				restaurant: restaurant.data,
			};
		} catch (error) {
			if (isForbiddenOrNotFoundError(error)) {
				throw redirect({
					to: "/restaurants",
					search: restaurantSearchDefaults,
				});
			}
			throw error;
		}
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Recommendations] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: RecommendationsRouteComponent,
});

function RecommendationsRouteComponent() {
	const { publicId } = Route.useParams();
	const { open, close } = useModal();

	const { data: recommendations } = useSuspenseQuery(
		restaurantRecommendationListQueryOptions(publicId),
	);

	const { data: restaurantResponse } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantResponse.data;
	const permissions = useRestaurantPermissions(restaurant);

	if (!permissions.canViewRecommendations) {
		throw redirect({
			to: "/restaurants/$publicId",
			params: { publicId },
		});
	}

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Recommendations", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	const createMutation = useCreateRestaurantRecommendation(publicId);
	const updateMutation = useUpdateRestaurantRecommendation(publicId);
	const deleteMutation = useDeleteRestaurantRecommendation(publicId);
	const reorderMutation = useReorderRestaurantRecommendations(publicId);

	const actions = useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Add Recommendation Media",
					description: "Upload an image or PDF document.",
					Content: RecommendationForm,
					payload: {
						onSubmit: async (formData: FormData) => {
							formData.append("restaurant_id", publicId);
							await createMutation.mutateAsync(formData);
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
						onSubmit: async (formData: FormData) => {
							formData.append("restaurant_id", publicId);
							formData.append("public_id", recommendation.public_id);
							await updateMutation.mutateAsync(formData);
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
			reorderRecommendations: async (orderedPublicIds: string[]) => {
				await reorderMutation.mutateAsync(orderedPublicIds);
			},
			permissions: {
				canCreateRecommendations: permissions.canCreateRecommendations,
				canEditRecommendations: permissions.canEditRecommendations,
				canDeleteRecommendations: permissions.canDeleteRecommendations,
			},
		}),
		[
			open,
			close,
			createMutation,
			updateMutation,
			deleteMutation,
			reorderMutation,
			permissions.canCreateRecommendations,
			permissions.canEditRecommendations,
			permissions.canDeleteRecommendations,
			publicId,
		],
	);

	return (
		<RecommendationsActionsProvider value={actions}>
			<RecommendationsPage recommendations={recommendations} />
		</RecommendationsActionsProvider>
	);
}
