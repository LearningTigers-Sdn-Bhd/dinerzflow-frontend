import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { PremiseTeamHeader } from "@/features/premises/premise-team/header";
import { usePremiseTeamUrlState } from "@/features/premises/premise-team/hooks/use-team-url-state";
import { PremiseTeamTable } from "@/features/premises/premise-team/table";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { premiseTeamQueryOptions } from "@/server/api/premise-team/queries";
import { premiseMemberSearchSchema } from "@/server/api/premise-team/schema";
import { premiseQueryOptions } from "@/server/api/premises/queries";
import { premiseSearchDefaults } from "@/server/api/premises/schema";

export const Route = createFileRoute("/_authenticated/premises/$publicId/team")(
	{
		validateSearch: (search) => premiseMemberSearchSchema.parse(search),
		loaderDeps: ({ search }) => ({ search }),
		loader: async ({ context, params, deps }) => {
			try {
				await Promise.all([
					context.queryClient.ensureQueryData(
						premiseTeamQueryOptions(params.publicId, deps.search),
					),
					context.queryClient.ensureQueryData(
						premiseQueryOptions(params.publicId),
					),
				]);
			} catch (error) {
				if (
					error &&
					typeof error === "object" &&
					"status" in error &&
					(error.status === 403 || error.status === 404)
				) {
					throw redirect({
						to: "/premises",
						search: premiseSearchDefaults,
					});
				}
				throw error;
			}
		},
		component: RouteComponent,
	},
);

function RouteComponent() {
	const { publicId } = Route.useParams();
	const search = Route.useSearch();
	const { data: rawData } = useSuspenseQuery(
		premiseTeamQueryOptions(publicId, search),
	);
	const { data: premiseData } = useSuspenseQuery(premiseQueryOptions(publicId));
	const urlState = usePremiseTeamUrlState(search);

	const premise = premiseData.data;

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Premises", link: "/premises" },
		{ label: premise.name, link: `/premises/${publicId}` },
		{ label: "Team", link: null },
	]);

	return (
		<div className="space-y-6">
			<PremiseTeamHeader />
			<PremiseTeamTable
				data={rawData.data}
				pageCount={rawData.meta.totalPages}
				controlled={urlState}
			/>
		</div>
	);
}
