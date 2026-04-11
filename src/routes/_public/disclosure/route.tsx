import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/disclosure")({
	component: RouteComponent,
});

function RouteComponent() {
	return <Outlet />;
}
