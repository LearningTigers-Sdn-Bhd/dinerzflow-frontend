import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/components/layout/main";
import { useAuth } from "@/components/provider/auth-provider";
import { DashboardProvider } from "@/features/dashboard/dashboard-context";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { dashboardOverviewQueryOptions } from "@/server/api/dashboard";

export const Route = createFileRoute("/_authenticated/dashboard")({
	loader: ({ context: { queryClient } }) =>
		queryClient.ensureQueryData(dashboardOverviewQueryOptions()),
	head: () => ({
		meta: [
			{
				title: "[Dashboard] | DinerzFlow",
			},
		],
	}),
	component: DashboardComponent,
});

function DashboardComponent() {
	const navigate = Route.useNavigate();
	const { isAuthenticated } = useAuth();
	const { data: overview } = useSuspenseQuery(dashboardOverviewQueryOptions());

	useBreadcrumbs([{ label: "Dashboard", link: null }]);

	return (
		<Main className="flex flex-col gap-6">
			<DashboardProvider
				value={{
					permissions: {
						canViewApiKeys: isAuthenticated,
					},
					openProfile: () => navigate({ to: "/settings/profile" }),
					openApiKeys: () => navigate({ to: "/settings/api-keys" }),
					openRestaurant: (publicId: string) =>
						navigate({ to: "/restaurants/$publicId", params: { publicId } }),
				}}
			>
				<DashboardPage overview={overview} />
			</DashboardProvider>
		</Main>
	);
}
