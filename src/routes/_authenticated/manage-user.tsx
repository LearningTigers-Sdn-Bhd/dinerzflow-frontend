import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/manage-user")({
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/_authenticated/manage-user"!</div>;
}
