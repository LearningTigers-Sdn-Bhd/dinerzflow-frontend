import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import AuthLayout from "@/components/layout/auth-layout";
import { AuthLayoutSkeleton } from "@/components/layout/auth-layout-skeleton";
import { sessionQueryOptions } from "@/server/api/auth/query";

export const Route = createFileRoute("/_authenticated")({
	beforeLoad: async ({ context }) => {
		const session =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		if (!session) {
			throw redirect({
				to: "/sign-in",
			});
		}
	},
	head: () => ({
		meta: [
			{
				name: "robots",
				content: "noindex, nofollow",
			},
		],
	}),
	pendingComponent: AuthLayoutSkeleton,
	pendingMs: 0,
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<AuthLayout>
			<Outlet />
		</AuthLayout>
	);
}
