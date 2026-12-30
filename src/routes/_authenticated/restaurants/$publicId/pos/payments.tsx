import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PaymentsPage } from "@/features/restaurants/pos/payments-page";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/payments",
)({
	component: PosPaymentsPageRoute,
});

function PosPaymentsPageRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <PaymentsPage restaurant={restaurant.data} />;
}
