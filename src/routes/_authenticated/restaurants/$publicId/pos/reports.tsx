import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "@/features/restaurants/pos/reports-page";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/reports",
)({
	component: PosReportsPageRoute,
});

function PosReportsPageRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <ReportsPage restaurant={restaurant.data} />;
}
