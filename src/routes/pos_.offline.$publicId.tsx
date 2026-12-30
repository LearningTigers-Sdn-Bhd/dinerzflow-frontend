import { createFileRoute } from "@tanstack/react-router";
import { OfflinePage } from "@/features/restaurants/pos/offline-page";

// Outside /pos and without a loader, because it must open when no server answers.
export const Route = createFileRoute("/pos_/offline/$publicId")({
	ssr: false,
	head: () => ({
		meta: [
			{ title: "Offline sales | DinerzFlow" },
			{ name: "robots", content: "noindex, nofollow" },
		],
	}),
	component: PosOfflineRoute,
});

function PosOfflineRoute() {
	const { publicId } = Route.useParams();
	return <OfflinePage key={publicId} publicId={publicId} />;
}
