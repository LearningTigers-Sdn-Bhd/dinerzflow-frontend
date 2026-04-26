import { createFileRoute, redirect } from "@tanstack/react-router";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { sectionsQueryOptions } from "@/server/api/table-planning";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/table-planning",
)({
	loader: async ({ context, params }) => {
		// Fire requests in parallel
		const [permissions, restaurantData] = await Promise.all([
			context.queryClient.ensureQueryData(permissionsQueryOptions),
			context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			),
			context.queryClient.ensureQueryData(
				sectionsQueryOptions(params.publicId),
			),
		]);

		if (
			!hasRestaurantPermission(
				permissions,
				params.publicId,
				"feature:table_reservation",
			)
		) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId: params.publicId },
			});
		}

		if (
			!hasRestaurantPermission(permissions, params.publicId, "sections:view")
		) {
			throw redirect({
				to: "/restaurants/$publicId",
				params: { publicId: params.publicId },
			});
		}

		return {
			restaurant: restaurantData.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Table Planning] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
});
