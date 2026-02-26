import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { OverviewHeader } from "@/features/restaurants/overview/header";
import { OverviewDetails } from "@/features/restaurants/overview/overview";
import { QuickActions } from "@/features/restaurants/overview/quick-actions";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantQueryOptions } from "@/server/api/restaurants/queries";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

export const Route = createFileRoute("/_authenticated/restaurants/$publicId/")({
	loader: async ({ context, params }) => {
		try {
			await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);
		} catch (error) {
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
	const { data: rawData } = useSuspenseQuery(restaurantQueryOptions(publicId));
	const restaurant = rawData.data;
	const { canEditRestaurant } = useRestaurantPermissions(restaurant);

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Restaurants", link: "/restaurants" },
		{ label: restaurant.name, link: null },
	]);

	return (
		<div className="space-y-6">
			<OverviewHeader restaurant={restaurant} />
			<div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
				<div
					className={
						canEditRestaurant
							? "md:col-span-2 lg:col-span-3"
							: "md:col-span-3 lg:col-span-4"
					}
				>
					<OverviewDetails restaurant={restaurant} />
				</div>
				{canEditRestaurant && (
					<div className="md:col-span-1 lg:col-span-1">
						<QuickActions restaurant={restaurant} />
					</div>
				)}
			</div>
		</div>
	);
}
