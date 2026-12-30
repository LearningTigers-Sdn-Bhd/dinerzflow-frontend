import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useMemo } from "react";
import { PosLayout } from "@/features/restaurants/pos/pos-layout";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import {
	hasRestaurantPermission,
	permissionsQueryOptions,
} from "@/server/api/permissions";
import { restaurantQueryOptions } from "@/server/api/restaurants";

export const Route = createFileRoute(
	"/_authenticated/restaurants/$publicId/pos",
)({
	loader: async ({ context, params }) => {
		const [permissions, restaurant] = await Promise.all([
			context.queryClient.ensureQueryData(permissionsQueryOptions),
			context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			),
		]);
		if (!hasRestaurantPermission(permissions, params.publicId, "pos:manage")) {
			throw redirect({ to: "/pos/$publicId", params });
		}
		return { restaurant: restaurant.data };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: `[POS setup] ${loaderData?.restaurant?.name || "Restaurant"} | DinerzFlow`,
			},
		],
	}),
	component: PosRouteComponent,
});

function PosRouteComponent() {
	const { publicId } = Route.useParams();
	const { data: restaurant } = useSuspenseQuery(
		restaurantQueryOptions(publicId),
	);
	const name = restaurant.data.name;

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: name, link: `/restaurants/${publicId}` },
			{ label: "POS setup", link: null },
		],
		[name, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	return (
		<PosLayout publicId={publicId}>
			<Outlet />
		</PosLayout>
	);
}
