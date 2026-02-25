import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { usePremisePermissions } from "@/features/premises/hooks/use-premise-permissions";
import { OverviewHeader } from "@/features/premises/overview/header";
import { OverviewDetails } from "@/features/premises/overview/overview";
import { QuickActions } from "@/features/premises/overview/quick-actions";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { premiseQueryOptions } from "@/server/api/premises/queries";
import { premiseSearchDefaults } from "@/server/api/premises/schema";

export const Route = createFileRoute("/_authenticated/premises/$publicId/")({
	loader: async ({ context, params }) => {
		try {
			await context.queryClient.ensureQueryData(
				premiseQueryOptions(params.publicId),
			);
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
});

function RouteComponent() {
	const { publicId } = Route.useParams();
	const { data: rawData } = useSuspenseQuery(premiseQueryOptions(publicId));
	const premise = rawData.data;
	const { canEditPremise } = usePremisePermissions(premise);

	useBreadcrumbs([
		{ label: "Dashboard", link: "/dashboard" },
		{ label: "Premises", link: "/premises" },
		{ label: premise.name, link: null },
	]);

	return (
		<div className="space-y-6">
			<OverviewHeader premise={premise} />
			<div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
				<div
					className={
						canEditPremise
							? "md:col-span-2 lg:col-span-3"
							: "md:col-span-3 lg:col-span-4"
					}
				>
					<OverviewDetails premise={premise} />
				</div>
				{canEditPremise && (
					<div className="md:col-span-1 lg:col-span-1">
						<QuickActions premise={premise} />
					</div>
				)}
			</div>
		</div>
	);
}
