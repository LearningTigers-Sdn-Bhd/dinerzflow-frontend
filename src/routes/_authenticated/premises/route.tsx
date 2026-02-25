import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/premises")({
	component: RouteComponent,
});

function RouteComponent() {
	return <Outlet />;
}
