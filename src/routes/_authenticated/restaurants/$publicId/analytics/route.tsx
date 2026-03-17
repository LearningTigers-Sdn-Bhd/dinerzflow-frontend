import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AnalyticsLayout } from "@/features/restaurants/analytics/layout";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/analytics",
)({
	component: AnalyticsRouteComponent,
});

function AnalyticsRouteComponent() {
	const { publicId } = Route.useParams();

	return (
		<AnalyticsLayout restaurantPublicId={publicId}>
			<Outlet />
		</AnalyticsLayout>
	);
}
