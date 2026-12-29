import { createFileRoute } from "@tanstack/react-router";
import { KitchenPage } from "@/features/restaurants/pos/kitchen-page";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/kitchen",
)({
	component: PosKitchenRoute,
});

function PosKitchenRoute() {
	const { publicId } = Route.useParams();
	return <KitchenPage publicId={publicId} />;
}
