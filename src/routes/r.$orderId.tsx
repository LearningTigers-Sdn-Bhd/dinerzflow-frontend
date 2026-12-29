import { createFileRoute } from "@tanstack/react-router";
import { ReceiptPage } from "@/features/restaurants/pos/receipt-page";
import { posPublicReceiptQueryOptions } from "@/server/api/pos";

export const Route = createFileRoute("/r/$orderId")({
	loader: ({ context, params }) =>
		context.queryClient.ensureQueryData(
			posPublicReceiptQueryOptions(params.orderId),
		),
	head: () => ({
		meta: [
			{ title: "Receipt | DinerzFlow" },
			// The link is private to the people at the table.
			{ name: "robots", content: "noindex" },
		],
	}),
	component: ReceiptPageRoute,
	errorComponent: () => (
		<p className="p-8 text-center">This receipt was not found.</p>
	),
});

function ReceiptPageRoute() {
	const { orderId } = Route.useParams();
	return <ReceiptPage orderId={orderId} />;
}
