import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { DataTableSkeleton } from "@/components/data-table/skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { RestaurantsLayout } from "@/features/restaurants/layout/restaurants-layout";
import { isForbiddenOrNotFoundError } from "@/lib/http-error";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { restaurantSearchDefaults } from "@/server/api/restaurants/schema";

const restaurantParamsSchema = z.object({
	publicId: z.string().trim().min(1),
});

export const Route = createFileRoute("/_authenticated/restaurants/$publicId")({
	params: {
		parse: (params) => restaurantParamsSchema.parse(params),
	},
	loader: async ({ context, params }) => {
		try {
			await context.queryClient.ensureQueryData(
				restaurantQueryOptions(params.publicId),
			);
		} catch (error) {
			// If 403 or 404, redirect to list
			if (isForbiddenOrNotFoundError(error)) {
				throw redirect({
					to: "/restaurants",
					search: restaurantSearchDefaults,
				});
			}
			throw error;
		}
	},
	pendingMs: 0,
	pendingComponent: RestaurantDetailPending,
	component: RouteComponent,
});

function RestaurantDetailPending() {
	const { publicId } = Route.useParams();
	return (
		<RestaurantsLayout publicId={publicId}>
			<div className="space-y-6">
				<div className="flex items-center justify-between">
					<Skeleton className="h-7 w-40" />
					<Skeleton className="h-9 w-28" />
				</div>
				<DataTableSkeleton />
			</div>
		</RestaurantsLayout>
	);
}

function RouteComponent() {
	const { publicId } = Route.useParams();
	useSuspenseQuery(restaurantQueryOptions(publicId));

	return (
		<RestaurantsLayout publicId={publicId}>
			<Outlet />
		</RestaurantsLayout>
	);
}
