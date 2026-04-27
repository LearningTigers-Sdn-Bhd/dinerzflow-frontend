import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
import { webhookIntegrationListOptions } from "@/server/api/webhook-integrations";
import type { WebhookIntegration } from "@/server/api/webhook-integrations/schema";
import { WebhookIntegrationCard } from "./components/webhook-integration-card";

interface WebhookIntegrationsPageProps {
	publicId: string;
}

export function WebhookIntegrationsPage({
	publicId,
}: WebhookIntegrationsPageProps) {
	const { data: webhooks } = useSuspenseQuery(
		webhookIntegrationListOptions(publicId),
	);
	const { has } = useRestaurantPermissionContext(publicId);

	const categories = useMemo(
		() => [
			{ id: "onboarding", label: "Onboarding", features: ["customer"] },
			{ id: "vouchers", label: "Vouchers", features: ["voucher"] },
			...(has("feature:table_reservation")
				? [
						{
							id: "reservations",
							label: "Reservations",
							features: ["table_reservation"],
						},
					]
				: []),
		],
		[has],
	);

	const groupedWebhooks = useMemo(() => {
		const groups: Record<string, WebhookIntegration[]> = {};
		for (const category of categories) {
			groups[category.id] = webhooks.filter((webhook) =>
				category.features.includes(webhook.feature),
			);
		}
		return groups;
	}, [webhooks, categories]);

	return (
		<div className="space-y-10">
			{categories.map((category) => {
				const items = groupedWebhooks[category.id] || [];
				if (items.length === 0) return null;

				return (
					<section key={category.id} className="space-y-6">
						<div className="flex items-center gap-4">
							<h3 className="font-semibold text-lg capitalize tracking-tight">
								{category.label}
							</h3>
							<div className="h-px flex-1 bg-border" />
						</div>

						<div className="flex flex-col gap-6">
							{items.map((webhook) => (
								<WebhookIntegrationCard
									key={webhook.feature}
									publicId={publicId}
									webhook={webhook}
								/>
							))}
						</div>
					</section>
				);
			})}
		</div>
	);
}
