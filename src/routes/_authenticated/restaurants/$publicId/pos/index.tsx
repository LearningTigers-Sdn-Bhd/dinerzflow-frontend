import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos/",
)({
	loader: ({ params }) => {
		throw redirect({
			to: "/restaurants/$publicId/pos/menu",
			params,
			replace: true,
		});
	},
});
