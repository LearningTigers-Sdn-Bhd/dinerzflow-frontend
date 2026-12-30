import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { EinvoicePage } from "@/features/restaurants/pos/einvoice-page";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/einvoice",
)({
	component: PosEinvoicePageRoute,
});

function PosEinvoicePageRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <EinvoicePage restaurant={restaurant.data} />;
}
