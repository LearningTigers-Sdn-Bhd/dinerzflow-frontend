import { useSuspenseQuery } from "@tanstack/react-query";
import { createLazyFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { useCanvasControlStore } from "@/features/restaurants/table-planning/control-store";
import { PlanningPage } from "@/features/restaurants/table-planning/planning-page";
import { useTablePlanningStore } from "@/features/restaurants/table-planning/store";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createLazyFileRoute(
	"/_authenticated/restaurants/$publicId/table-planning",
)({
	component: TablePlanningRouteComponent,
});

function TablePlanningRouteComponent() {
	const { publicId } = Route.useParams();
	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const restaurant = restaurantData.data;

	const reset = useTablePlanningStore((s) => s.reset);

	// Reset both stores when navigating away from this route.
	// canvasControlStore is a singleton and is never reset elsewhere,
	// so scale/offset would persist across restaurant navigations without this.
	useEffect(
		() => () => {
			reset();
			useCanvasControlStore.getState().resetViewport();
		},
		[reset],
	);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurant.name, link: `/restaurants/${publicId}` },
			{ label: "Table Planning", link: null },
		],
		[restaurant.name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return <PlanningPage publicId={publicId} restaurant={restaurant} />;
}
