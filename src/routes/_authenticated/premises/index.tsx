import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { DataTableSkeleton } from "@/components/data-table";
import { Main } from "@/components/layout/main";
import { premisesTableConfig } from "@/features/premises/entry/data/control";
import { PremisesHeader } from "@/features/premises/entry/header";
import { PremisesTable } from "@/features/premises/entry/table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { premisesQueryOptions } from "@/server/api/premises/queries";
import { premiseSearchSchema } from "@/server/api/premises/schema";

export const Route = createFileRoute("/_authenticated/premises/")({
	validateSearch: premiseSearchSchema,
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		context.queryClient.ensureQueryData(premisesQueryOptions(deps.search)),
	component: PremisesPageComponent,
});

function PremisesPageComponent() {
	const search = Route.useSearch();
	const { data } = useSuspenseQuery(premisesQueryOptions(search));

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Premises", link: null },
	]);

	return (
		<Main className="flex flex-col gap-6">
			<PremisesHeader />

			<Suspense
				fallback={<DataTableSkeleton {...premisesTableConfig.skeleton} />}
			>
				<PremisesTable
					data={data.data}
					search={search}
					pageCount={data.meta.totalPages}
				/>
			</Suspense>
		</Main>
	);
}
