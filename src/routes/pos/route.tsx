import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { sessionQueryOptions } from "@/server/api/auth/query";

// Outside _authenticated on purpose: the till has no admin sidebars.
export const Route = createFileRoute("/pos")({
	beforeLoad: async ({ context }) => {
		const session =
			await context.queryClient.ensureQueryData(sessionQueryOptions);
		if (!session) throw redirect({ to: "/sign-in" });
	},
	head: () => ({
		meta: [
			{ title: "POS | DinerzFlow" },
			{ name: "robots", content: "noindex, nofollow" },
		],
	}),
	component: Outlet,
});
