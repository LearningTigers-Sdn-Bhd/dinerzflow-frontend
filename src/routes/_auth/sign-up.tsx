import { createFileRoute } from "@tanstack/react-router";
import { SignUpFeature } from "@/features/auth/sign-up";

export const Route = createFileRoute("/_auth/sign-up")({
	component: RouteComponent,
});

function RouteComponent() {
	return <SignUpFeature />;
}
