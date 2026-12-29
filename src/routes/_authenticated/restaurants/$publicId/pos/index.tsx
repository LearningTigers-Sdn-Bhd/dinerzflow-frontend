import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { TerminalPage } from "@/features/restaurants/pos/terminal-page";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/",
)({
	validateSearch: z.object({ order: z.string().optional().catch(undefined) }),
	component: PosTerminalRoute,
});

function PosTerminalRoute() {
	const { publicId } = Route.useParams();
	const { order } = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const { has } = useRestaurantPermissionContext(publicId);
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);

	return (
		<TerminalPage
			restaurant={restaurant.data}
			orderId={order}
			canManage={has("pos:manage")}
			onSelect={(selected) => navigate({ search: { order: selected } })}
		/>
	);
}
