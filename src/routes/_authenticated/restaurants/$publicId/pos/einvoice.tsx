import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { EinvoicePage } from "@/features/restaurants/pos/einvoice-page";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/einvoice",
)({
	loader: async ({ context, params }) => {
		const permissions = await context.queryClient.ensureQueryData(
			permissionsQueryOptions,
		);
		if (!hasRestaurantPermission(permissions, params.publicId, "pos:manage")) {
			throw redirect({ to: "/restaurants/$publicId/pos", params });
		}
	},
	component: PosEinvoicePageRoute,
});

function PosEinvoicePageRoute() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	return <EinvoicePage restaurant={restaurant.data} />;
}
