import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import RestaurantsLayout from "@/features/restaurants/layout/restaurants-layout";
import { restaurantQueryOptions } from "@/server/api/restaurants/queries";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

export const Route = createFileRoute("/_authenticated/restaurants/$publicId")({
	loader: async ({ context, params }) => {
		try {
			await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);
		} catch (error) {
			// If 403 or 404, redirect to list
			if (
				error &&
				typeof error === "object" &&
				"status" in error &&
				(error.status === 403 || error.status === 404)
			) {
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
