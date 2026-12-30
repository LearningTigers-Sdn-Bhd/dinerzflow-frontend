import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { KitchenPage } from "@/features/restaurants/pos/kitchen-page";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute("/pos/$publicId/kitchen")({
	component: PosKitchenRoute,
});

function PosKitchenRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return (
		<KitchenPage publicId={publicId} timezone={restaurant.data.timezone} />
	);
}
