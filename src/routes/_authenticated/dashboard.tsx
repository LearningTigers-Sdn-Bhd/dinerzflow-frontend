import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/components/provider/auth-provider";
import { Button } from "@/components/ui/button";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { useLogout } from "@/hooks/use-logout";

export const Route = createFileRoute("/_authenticated/dashboard")({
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
	const { session: user } = useAuth();
	const { logout, isPending } = useLogout();

	useBreadcrumbs([{ label: "Dashboard", link: null }]);

	return (
		<div className="p-8 space-y-4">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-bold">Welcome, {user?.name}!</h1>
				<Button variant="outline" onClick={logout} disabled={isPending}>
					{isPending ? "Logging out..." : "Logout"}
				</Button>
			</div>
			<p className="text-muted-foreground">
				You are logged in as {user?.email} with the role {user?.role}.
			</p>
		</div>
	);
}
