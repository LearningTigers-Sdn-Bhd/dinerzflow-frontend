import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShiftPage } from "@/features/restaurants/pos/shift-page";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/shift",
)({
	component: PosShiftPageRoute,
});

function PosShiftPageRoute() {
	const { publicId } = Route.useParams();
	const { has } = useRestaurantPermissionContext(publicId);
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return (
		<ShiftPage restaurant={restaurant.data} canManage={has("pos:manage")} />
	);
}
