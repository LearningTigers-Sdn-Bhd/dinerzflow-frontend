import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import PremisesLayout from "@/features/premises/layout/premises-layout";
import { premiseQueryOptions } from "@/server/api/premises/queries";
import { premiseSearchDefaults } from "@/server/api/premises/schema";

export const Route = createFileRoute("/_authenticated/premises/$publicId")({
	loader: async ({ context, params }) => {
		try {
			await context.queryClient.ensureQueryData(
				premiseQueryOptions(params.publicId),
			);
		} catch (error) {
			// If 403 or 404, redirect to list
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
	const { data: premise } = useQuery(premiseQueryOptions(publicId));

	if (!premise) return null;

	return (
		<PremisesLayout publicId={publicId}>
			<Outlet />
		</PremisesLayout>
	);
}
