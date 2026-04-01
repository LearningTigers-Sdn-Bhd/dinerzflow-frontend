import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/api-docs/restaurants")({
	component: RouteComponent,
});

function RouteComponent() {
	return <Outlet />;
}
