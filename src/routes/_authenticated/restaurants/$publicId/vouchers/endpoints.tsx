import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/vouchers/endpoints",
)({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>Hello "/_authenticated/restaurants/$publicId/vouchers/endpoints"!</div>
	);
}
