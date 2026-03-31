import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhooks",
)({
	component: () => <Outlet />,
});
