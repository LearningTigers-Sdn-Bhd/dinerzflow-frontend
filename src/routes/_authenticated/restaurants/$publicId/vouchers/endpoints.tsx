import { createFileRoute } from "@tanstack/react-router";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/vouchers/endpoints",
)({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		const data = await queryClient.ensureQueryData(
			restaurantQueryOptions(publicId),
		);
		return {
			restaurant: data.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[Voucher Endpoints] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div>Hello "/_authenticated/restaurants/$publicId/vouchers/endpoints"!</div>
	);
}
