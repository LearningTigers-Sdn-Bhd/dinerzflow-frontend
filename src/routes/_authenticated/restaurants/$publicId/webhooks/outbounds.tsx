import { createFileRoute } from "@tanstack/react-router";
import { OutboundEndpointsPage } from "@/features/restaurants/outbound-endpoints/outbound-page";
import { webhookOutboundListOptions } from "@/server/api/webhook-outbounds";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhooks/outbounds",
)({
	loader: ({ context: { queryClient }, params: { publicId } }) =>
		queryClient.ensureQueryData(webhookOutboundListOptions(publicId)),
	component: OutboundWebhooksRoute,
});

function OutboundWebhooksRoute() {
	const { publicId } = Route.useParams();

	return <OutboundEndpointsPage publicId={publicId} />;
}
