import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { TableQrPage } from "@/features/restaurants/pos/table-qr-page";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/table-qr",
)({
	component: PosTableQrPageRoute,
});

function PosTableQrPageRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <TableQrPage restaurant={restaurant.data} />;
}
