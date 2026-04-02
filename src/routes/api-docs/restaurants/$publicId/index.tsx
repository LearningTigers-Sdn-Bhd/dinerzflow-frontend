import { createFileRoute } from "@tanstack/react-router";
import { ApiDocsEntryPage } from "@/features/api-docs/entry/entry-page";
import { publicRestaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute("/api-docs/restaurants/$publicId/")({
	loader: async ({ context: { queryClient }, params: { publicId } }) => {
		const data = await queryClient.ensureQueryData(
			publicRestaurantQueryOptions(publicId),
		);
		return {
			restaurant: data.data,
		};
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[API Docs] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	return <ApiDocsEntryPage publicId={publicId} />;
}
