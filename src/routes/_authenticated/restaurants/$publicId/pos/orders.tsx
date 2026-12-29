import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { OrdersPage } from "@/features/restaurants/pos/orders-page";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/orders",
)({
	component: PosOrdersRoute,
});

function PosOrdersRoute() {
	const { publicId } = Route.useParams();
	const { has } = useRestaurantPermissionContext(publicId);
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return (
		<OrdersPage restaurant={restaurant.data} canManage={has("pos:manage")} />
	);
}
