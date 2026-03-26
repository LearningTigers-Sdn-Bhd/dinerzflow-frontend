import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { EndpointsActionsProvider } from "@/features/restaurants/endpoints/endpoints-context";
import { EndpointsPage } from "@/features/restaurants/endpoints/endpoints-page";
import { EndpointDetailModal } from "@/features/restaurants/endpoints/modal/endpoint-detail-modal";
import { useRestaurantFeatures } from "@/features/restaurants/hooks/use-restaurant-features";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useModal } from "@/hooks/use-modal";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { webhookEndpointListOptions } from "@/server/api/webhook-endpoints";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/endpoints",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		await Promise.all([
			queryClient.ensureQueryData(restaurantQueryOptions(publicId)),
			queryClient.ensureQueryData(webhookEndpointListOptions(publicId)),
		]);
	},
	component: EndpointsRouteComponent,
});

function EndpointsRouteComponent() {
	const { publicId } = Route.useParams();
	const { open } = useModal();
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;
	const { isTableReservationEnabled } = useRestaurantFeatures(publicId);

	const actions = useMemo(
		() => ({
			openDetails: (slug: string) => {
				open({
					title: "Endpoint Details",
					size: "full",
					showCloseButton: true,
					Content: EndpointDetailModal,
					payload: {
						restaurantId: publicId,
						slug,
					},
				});
			},
			isTableReservationEnabled,
		}),
		[open, publicId, isTableReservationEnabled],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Webhooks", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<EndpointsActionsProvider value={actions}>
			<EndpointsPage publicId={publicId} />
		</EndpointsActionsProvider>
	);
}
