import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { publicRestaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute("/api-docs/restaurants/$publicId")({
	beforeLoad: async ({ context: { queryClient }, params: { publicId } }) => {
		const response = await queryClient.ensureQueryData(
			publicRestaurantQueryOptions(publicId),
		);

		const features = response?.data?.features || [];
		const isExposeApiDocsEnabled = features.some(
			(f: { feature: string }) => f.feature === "expose_api_docs",
		);

		if (!isExposeApiDocsEnabled) {
			throw redirect({
				to: "/",
			});
		}
	},
	component: RouteComponent,
});

function RouteComponent() {
	return <Outlet />;
}
