import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { DataTableSkeleton } from "@/components/data-table";
import { Main } from "@/components/layout/main";
import { restaurantsTableConfig } from "@/features/restaurants/entry/data/control";
import { RestaurantsHeader } from "@/features/restaurants/entry/header";
import { RestaurantsTable } from "@/features/restaurants/entry/table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { restaurantsQueryOptions } from "@/server/api/restaurants/queries";
import { restaurantSearchSchema } from "@/server/api/restaurants/schema";

export const Route = createFileRoute("/_authenticated/restaurants/")({
	validateSearch: restaurantSearchSchema,
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		context.queryClient.ensureQueryData(restaurantsQueryOptions(deps.search)),
	component: RestaurantsPageComponent,
});

function RestaurantsPageComponent() {
	const search = Route.useSearch();
	const { data } = useSuspenseQuery(restaurantsQueryOptions(search));

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Restaurants", link: null },
	]);

	return (
		<Main className="flex flex-col gap-6">
			<RestaurantsHeader />

			<Suspense
				fallback={<DataTableSkeleton {...restaurantsTableConfig.skeleton} />}
			>
				<RestaurantsTable
					data={data.data}
					search={search}
					pageCount={data.meta.totalPages}
				/>
			</Suspense>
		</Main>
	);
}
