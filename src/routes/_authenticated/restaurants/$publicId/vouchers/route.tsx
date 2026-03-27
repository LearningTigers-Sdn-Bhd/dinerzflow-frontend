import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/vouchers",
)({
	component: () => <Outlet />,
});
