import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { EndpointDetailModal } from "@/components/endpoints/modal/endpoint-detail-modal";
import { useRestaurantFeatures } from "@/features/restaurants/hooks/use-restaurant-features";
import { InboundEndpointsActionsProvider } from "@/features/restaurants/webhooks/inbound/endpoints-context";
import { InboundEndpointsPage } from "@/features/restaurants/webhooks/inbound/endpoints-page";
import { useModal } from "@/hooks/use-modal";
import { inboundEndpointListOptions } from "@/server/api/inbound-endpoints";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhooks/inbounds",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		await queryClient.ensureQueryData(inboundEndpointListOptions(publicId));
	},
	component: InboundEndpointsRouteComponent,
});

function InboundEndpointsRouteComponent() {
	const { publicId } = Route.useParams();
	const { open } = useModal();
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

	return (
		<InboundEndpointsActionsProvider value={actions}>
			<InboundEndpointsPage publicId={publicId} />
		</InboundEndpointsActionsProvider>
	);
}
