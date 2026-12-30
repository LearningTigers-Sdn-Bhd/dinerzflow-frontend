import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { CustomerScreen } from "@/features/restaurants/pos/customer-screen";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute("/pos/display/$publicId")({
	loader: async ({ context, params }) => {
		const permissions = await context.queryClient.ensureQueryData(
			permissionsQueryOptions,
		);
		if (!hasRestaurantPermission(permissions, params.publicId, "pos:operate")) {
			throw redirect({ to: "/pos" });
		}
		await context.queryClient.ensureQueryData(
			restaurantQueryOptions(params.publicId),
		);
	},
	head: () => ({ meta: [{ title: "Customer screen | DinerzFlow" }] }),
	component: CustomerScreenRoute,
});

function CustomerScreenRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <CustomerScreen publicId={publicId} name={restaurant.data.name} />;
}
