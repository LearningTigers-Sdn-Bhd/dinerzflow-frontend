import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { TillLayout } from "@/features/restaurants/pos/till-layout";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute("/pos/$publicId")({
	loader: async ({ context, params }) => {
		const permissions = await context.queryClient.ensureQueryData(
			permissionsQueryOptions,
		);
		if (!hasRestaurantPermission(permissions, params.publicId, "pos:operate")) {
			throw redirect({ to: "/pos" });
		}
		const restaurant = await context.queryClient.ensureQueryData(
			restaurantQueryOptions(params.publicId),
		);
		return { restaurant: restaurant.data };
	},
	head: ({ loaderData }) => ({
		meta: [
			{ title: `[POS] ${loaderData?.restaurant.name ?? ""} | DinerzFlow` },
		],
	}),
	component: TillRoute,
});

function TillRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return (
		// The key drops everything on screen when the restaurant changes.
		<TillLayout key={publicId} restaurant={restaurant.data}>
			<Outlet />
		</TillLayout>
	);
}
