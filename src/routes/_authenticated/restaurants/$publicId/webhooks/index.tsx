import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/webhooks/",
)({
	beforeLoad: ({ params: { publicId } }) => {
		throw redirect({
			to: "/restaurants/$publicId/webhooks/inbounds",
			params: { publicId },
		});
	},
});
