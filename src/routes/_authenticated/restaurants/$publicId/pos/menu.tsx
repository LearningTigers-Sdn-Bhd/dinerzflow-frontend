import { createFileRoute, redirect } from "@tanstack/react-router";
import { MenuPage } from "@/features/restaurants/pos/menu-page";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/menu",
)({
	loader: async ({ context, params }) => {
		const permissions = await context.queryClient.ensureQueryData(
			permissionsQueryOptions,
		);
		if (!hasRestaurantPermission(permissions, params.publicId, "pos:manage")) {
			throw redirect({ to: "/restaurants/$publicId/pos", params });
		}
	},
	component: PosMenuRoute,
});

function PosMenuRoute() {
	const { publicId } = Route.useParams();
	return <MenuPage publicId={publicId} />;
}
