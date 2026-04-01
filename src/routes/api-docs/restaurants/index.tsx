import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api-docs/restaurants/")({
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/api-docs/restaurants/"!</div>;
}
