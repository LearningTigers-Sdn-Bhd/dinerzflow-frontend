import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api-docs/")({
	head: () => ({
		meta: [
			{
				title: "[API Reference] | DinerzFlow",
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Hello "/api-docs/"!</div>;
}
