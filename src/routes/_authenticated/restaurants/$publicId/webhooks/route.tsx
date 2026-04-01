import { createFileRoute } from "@tanstack/react-router";
import { WebhookLayout } from "@/features/restaurants/webhooks/webhook-layout";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhooks",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		await queryClient.ensureQueryData(restaurantQueryOptions(publicId));
	},
	component: WebhookRouteComponent,
});

export function WebhookRouteComponent() {
	const { publicId } = Route.useParams();

	return <WebhookLayout publicId={publicId} />;
}
