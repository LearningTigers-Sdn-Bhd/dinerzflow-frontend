import { createFileRoute, Outlet } from "@tanstack/react-router";
import SettingsLayout from "@/features/settings/layout/settings-layout";

export const Route = createFileRoute("/_authenticated/settings")({
	component: SettingsRouteComponent,
});

function SettingsRouteComponent() {
	return (
		<SettingsLayout>
			<Outlet />
		</SettingsLayout>
	);
}
