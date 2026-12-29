import { createFileRoute } from "@tanstack/react-router";
import { GuestPage } from "@/features/restaurants/pos/guest-page";
import { posGuestTableQueryOptions } from "@/server/api/pos";

export const Route = createFileRoute("/t/$token")({
	loader: ({ context, params }) =>
		context.queryClient.ensureQueryData(
			posGuestTableQueryOptions(params.token),
		),
	head: () => ({
		meta: [
			{ title: "Order at your table | DinerzFlow" },
			// The link is private to the people at the table.
			{ name: "robots", content: "noindex" },
		],
	}),
	component: GuestPageRoute,
	errorComponent: () => (
		<p className="p-8 text-center">
			This QR code is not in use. Please ask our staff.
		</p>
	),
});

function GuestPageRoute() {
	const { token } = Route.useParams();
	return <GuestPage token={token} />;
}
