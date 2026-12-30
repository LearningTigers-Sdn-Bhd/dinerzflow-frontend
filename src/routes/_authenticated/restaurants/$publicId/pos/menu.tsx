import { createFileRoute } from "@tanstack/react-router";
import { MenuPage } from "@/features/restaurants/pos/menu-page";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/menu",
)({
	component: PosMenuRoute,
});

function PosMenuRoute() {
	const { publicId } = Route.useParams();
	return <MenuPage publicId={publicId} />;
}
