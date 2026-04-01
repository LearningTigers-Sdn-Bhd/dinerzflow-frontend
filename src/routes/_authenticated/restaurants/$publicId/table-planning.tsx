import { createFileRoute, redirect } from "@tanstack/react-router";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { sectionsQueryOptions } from "@/server/api/table-planning";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/table-planning",
)({
	loader: async ({ context, params }) => {
		// Fire both requests in parallel; only the restaurant result is needed
		// for the feature-gate redirect check.
		const [restaurantData] = await Promise.all([
			context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			),
			context.queryClient.ensureQueryData(
				sectionsQueryOptions(params.publicId),
			),
		]);

		const features = restaurantData.data.features || [];
		const isEnabled = features.some((f) => f.feature === "table_reservation");

		if (!isEnabled) {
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
