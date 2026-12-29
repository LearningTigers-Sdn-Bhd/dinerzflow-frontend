import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { StockPage } from "@/features/restaurants/pos/stock-page";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/stock",
)({
	loader: async ({ context, params }) => {
		const permissions = await context.queryClient.ensureQueryData(
			permissionsQueryOptions,
		);
		if (!hasRestaurantPermission(permissions, params.publicId, "pos:manage")) {
			throw redirect({ to: "/restaurants/$publicId/pos", params });
		}
	},
	component: PosStockPageRoute,
});

function PosStockPageRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <StockPage restaurant={restaurant.data} />;
}
