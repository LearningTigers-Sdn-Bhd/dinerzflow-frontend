import { createFileRoute } from "@tanstack/react-router";
import { PromotionsPage } from "@/features/restaurants/pos/promotions-page";
import { posPromotionsQueryOptions } from "@/server/api/pos";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/promotions",
)({
	loader: ({ context, params }) =>
		context.queryClient.ensureQueryData(
			posPromotionsQueryOptions(params.publicId),
		),
	component: PosPromotionsRoute,
});

function PosPromotionsRoute() {
	const { publicId } = Route.useParams();
	return <PromotionsPage publicId={publicId} />;
}
