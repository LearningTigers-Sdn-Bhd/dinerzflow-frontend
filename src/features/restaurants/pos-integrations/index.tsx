import { useMemo } from "react";
import { useBreadcrumbs } from "@/hooks/use-breadcrumbs";
import { PosConfigForm } from "./components/pos-config-form";
import { CustomerSyncSection } from "./components/sections/customer-section";
import { WebhookSection } from "./components/sections/webhook-section";
import { PosIntegrationProvider } from "./context-provider";
import { PosIntegrationsHeader } from "./header";
import { usePosPermissions } from "./hooks/use-pos-permissions";

interface PosIntegrationsPageProps {
	publicId: string;
	restaurantName: string;
}

export function PosIntegrationsPage({
	publicId,
	restaurantName,
}: PosIntegrationsPageProps) {
	const { canView } = usePosPermissions(publicId);

	const breadcrumbs = useMemo(
		() => [
			{ label: "Dashboard", link: "/dashboard" },
			{ label: "Restaurants", link: "/restaurants" },
			{ label: restaurantName, link: `/restaurants/${publicId}` },
			{ label: "POS Integrations", link: null },
		],
		[restaurantName, publicId],
	);
	useBreadcrumbs(breadcrumbs);

	if (!canView) {
		return (
			<div className="flex min-h-[400px] flex-col items-center justify-center space-y-4">
				<h1 className="font-bold text-2xl">Not Authorized</h1>
				<p className="max-w-md text-center text-muted-foreground">
					You do not have the required permissions to view POS Integrations.
					Please contact your restaurant owner.
				</p>
			</div>
		);
	}

	return (
		<PosIntegrationProvider restaurantId={publicId}>
			<div className="space-y-10">
				<PosIntegrationsHeader />

				<PosConfigForm />

				<div className="grid gap-6 lg:grid-cols-2">
					<CustomerSyncSection />
					<WebhookSection />
				</div>
			</div>
		</PosIntegrationProvider>
	);
}
