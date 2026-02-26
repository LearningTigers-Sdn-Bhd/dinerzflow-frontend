import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { z } from "zod";
import RestaurantsLayout from "@/features/restaurants/layout/restaurants-layout";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

const restaurantParamsSchema = z.object({
	publicId: z.string().trim().min(1),
});

export const Route = createFileRoute("/_authenticated/restaurants/$publicId")({
	params: {
		parse: (params) => restaurantParamsSchema.parse(params),
	},
	loader: async ({ context, params }) => {
		try {
			await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);
		} catch (error) {
			// If 403 or 404, redirect to list
			if (isForbiddenOrNotFoundError(error)) {
				throw redirect({
					to: "/restaurants",
					search: restaurantSearchDefaults,
				});
			}
			throw error;
		}
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useQuery(restaurantQueryOptions(publicId));

	if (!restaurant) return null;

	return (
		<RestaurantsLayout publicId={publicId}>
			<Outlet />
		</RestaurantsLayout>
	);
}
