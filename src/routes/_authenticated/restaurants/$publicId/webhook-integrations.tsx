import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Webhook } from "lucide-react";
import { useMemo } from "react";
import { Heading } from "@/components/ui/heading";
import { WebhookIntegrationsPage } from "@/features/restaurants/webhook-integrations";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { webhookIntegrationListOptions } from "@/server/api/webhook-integrations";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhook-integrations",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		const [permissions, restaurantData] = await Promise.all([
			queryClient.ensureQueryData(permissionsQueryOptions),
			queryClient.ensureQueryData(restaurantQueryOptions(publicId)),
		]);

		if (
			!hasRestaurantPermission(
				permissions,
				publicId,
				"webhook_integrations:view",
			)
		) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId },
			});
		}

		await queryClient.ensureQueryData(webhookIntegrationListOptions(publicId));

		return {
			restaurant: restaurantData.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Webhook Integrations] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: WebhookIntegrationsRouteComponent,
});

function WebhookIntegrationsRouteComponent() {
	const { publicId } = Route.useParams();
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Webhook Integrations", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<div className="flex w-full max-w-7xl flex-col gap-8">
			<Heading
				title="Webhook Integrations"
				description="Configure external URLs to receive real-time updates when events occur in your restaurant."
				icon={Webhook}
			/>
			<WebhookIntegrationsPage publicId={publicId} />
		</div>
	);
}
