import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api-docs/restaurants/")({
	head: () => ({
		meta: [
			{
				title: "[Restaurant API] | DinerzFlow",
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/api-docs/restaurants/"!</div>;
}
