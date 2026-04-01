import { createFileRoute } from "@tanstack/react-router";
import { OutboundEndpointsPage } from "@/features/restaurants/webhooks/outbound/outbound-page";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { webhookOutboundListOptions } from "@/server/api/webhook-outbounds";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhooks/outbounds",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		const [restaurantData] = await Promise.all([
			queryClient.ensureQueryData(restaurantQueryOptions(publicId)),
			queryClient.ensureQueryData(webhookOutboundListOptions(publicId)),
		]);

		return {
			restaurant: restaurantData.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Outbound Webhooks] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: OutboundWebhooksRoute,
});

function OutboundWebhooksRoute() {
	const { publicId } = Route.useParams();

	return <OutboundEndpointsPage publicId={publicId} />;
}
