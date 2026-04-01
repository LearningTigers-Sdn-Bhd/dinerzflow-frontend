import { createFileRoute } from "@tanstack/react-router";
import { OutboundEndpointsPage } from "@/features/restaurants/webhooks/outbound/outbound-page";
import { webhookOutboundListOptions } from "@/server/api/webhook-outbounds";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhooks/outbounds",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		await queryClient.ensureQueryData(webhookOutboundListOptions(publicId));
	},
	component: OutboundWebhooksRoute,
});

function OutboundWebhooksRoute() {
	const { publicId } = Route.useParams();

	return <OutboundEndpointsPage publicId={publicId} />;
}
