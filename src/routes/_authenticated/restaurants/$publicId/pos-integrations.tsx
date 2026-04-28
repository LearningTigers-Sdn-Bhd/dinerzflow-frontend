import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { PosIntegrationsPage } from "@/features/restaurants/pos-integrations";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { posConfigQueryOptions } from "@/server/api/pos-integrations";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos-integrations",
)({
	loader: async ({ context, params }) => {
		try {
			const permissions = await context.queryClient.ensureQueryData(
				permissionsQueryOptions,
			);
			const restaurantResponse = await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);

			if (
				!hasRestaurantPermission(
					permissions,
					params.publicId,
					"pos_integration:view",
				)
			) {
				throw redirect({
					to: "/restaurants/$publicId",
					params: { publicId: params.publicId },
				});
			}

			await context.queryClient.ensureQueryData(
				posConfigQueryOptions(params.publicId),
			);

			return {
				restaurant: restaurantResponse.data,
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
				title: `[POS Integrations] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: PosIntegrationsPageComponent,
});

function PosIntegrationsPageComponent() {
	const { publicId } = Route.useParams();
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);

	return (
		<PosIntegrationsPage
			publicId={publicId}
			restaurantName={restaurantData.data.name}
		/>
	);
}
