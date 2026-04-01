import { createFileRoute } from "@tanstack/react-router";
import { SignInFeature } from "@/features/auth/sign-in";

export const Route = createFileRoute("/_auth/sign-in")({
	head: () => ({
		meta: [
			{
				title: "[Sign In] | DinerzFlow",
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	return <SignInFeature />;
}
