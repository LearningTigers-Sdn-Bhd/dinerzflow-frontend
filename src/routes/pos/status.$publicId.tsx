import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { StatusScreen } from "@/features/restaurants/pos/status-screen";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { posKitchenQueryOptions } from "@/server/api/pos";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute("/pos/status/$publicId")({
	loader: async ({ context, params }) => {
		const permissions = await context.queryClient.ensureQueryData(
			permissionsQueryOptions,
		);
		if (!hasRestaurantPermission(permissions, params.publicId, "pos:operate")) {
			throw redirect({ to: "/pos" });
		}
		await Promise.all([
			context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			),
			context.queryClient.ensureQueryData(
				posKitchenQueryOptions(params.publicId),
			),
		]);
	},
	head: () => ({ meta: [{ title: "Order status | DinerzFlow" }] }),
	component: StatusScreenRoute,
});

function StatusScreenRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <StatusScreen publicId={publicId} name={restaurant.data.name} />;
}
