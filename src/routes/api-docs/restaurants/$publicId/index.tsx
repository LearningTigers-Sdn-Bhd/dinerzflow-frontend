import { createFileRoute } from "@tanstack/react-router";
import { ApiDocsEntryPage } from "@/features/api-docs/entry/entry-page";

export const Route = createFileRoute("/api-docs/restaurants/$publicId/")({
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	return <ApiDocsEntryPage publicId={publicId} />;
}
