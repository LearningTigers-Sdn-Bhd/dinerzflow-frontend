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
	head: ({ loaderData }) => {
		const restaurantName = loaderData?.restaurant?.name || "Restaurant";
		const title = `[API Docs] ${restaurantName} | DinerzFlow`;
		const description = `Explore the public API documentation for ${restaurantName} on DinerzFlow.`;
		const ogImageUrl = `/api/image/og?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`;

		return {
			meta: [
				{
					title,
				},
				{
					name: "description",
					content: description,
				},
				{
					property: "og:title",
					content: title,
				},
				{
					property: "og:description",
					content: description,
				},
				{
					property: "og:image",
					content: ogImageUrl,
				},
				{
					name: "twitter:title",
					content: title,
				},
				{
					name: "twitter:description",
					content: description,
				},
				{
					name: "twitter:image",
					content: ogImageUrl,
				},
			],
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	return <ApiDocsEntryPage publicId={publicId} />;
}
