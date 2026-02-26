import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { RestaurantTeamHeader } from "@/features/restaurants/restaurant-team/header";
import { useRestaurantTeamUrlState } from "@/features/restaurants/restaurant-team/hooks/use-team-url-state";
import { RestaurantTeamTable } from "@/features/restaurants/restaurant-team/table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantTeamQueryOptions } from "@/server/api/restaurant-team/queries";
import { restaurantMemberSearchSchema } from "@/server/api/restaurant-team/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants/queries";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/team",
)({
	validateSearch: (search) => restaurantMemberSearchSchema.parse(search),
	loaderDeps: ({ search }) => ({ search }),
	loader: async ({ context, params, deps }) => {
		try {
			await Promise.all([
				context.queryClient.ensureQueryData(
					restaurantTeamQueryOptions(params.publicId, deps.search),
				),
				context.queryClient.ensureQueryData(
					restaurantQueryOptions(params.publicId),
				),
			]);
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
	const search = Route.useSearch();
	const { data: rawData } = useSuspenseQuery(
		restaurantTeamQueryOptions(publicId, search),
	);
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const urlState = useRestaurantTeamUrlState(search);

	const restaurant = restaurantData.data;

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Restaurants", link: "/restaurants" },
		{ label: restaurant.name, link: `/restaurants/${publicId}` },
		{ label: "Team", link: null },
	]);

	return (
		<div className="space-y-6">
			<RestaurantTeamHeader />
			<RestaurantTeamTable
				data={rawData.data}
				pageCount={rawData.meta.totalPages}
				controlled={urlState}
			/>
		</div>
	);
}
