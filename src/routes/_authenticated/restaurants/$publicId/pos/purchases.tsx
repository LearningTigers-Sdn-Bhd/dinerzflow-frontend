import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PurchasesPage } from "@/features/restaurants/pos/purchases-page";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/purchases",
)({
	component: PosPurchasesPageRoute,
});

function PosPurchasesPageRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <PurchasesPage restaurant={restaurant.data} />;
}
