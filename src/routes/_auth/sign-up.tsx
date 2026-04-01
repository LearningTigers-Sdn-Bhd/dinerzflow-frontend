import { createFileRoute } from "@tanstack/react-router";
import { SignUpFeature } from "@/features/auth/sign-up";

export const Route = createFileRoute("/_auth/sign-up")({
	head: () => ({
		meta: [
			{
				title: "[Create Account] | DinerzFlow",
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	return <SignUpFeature />;
}
