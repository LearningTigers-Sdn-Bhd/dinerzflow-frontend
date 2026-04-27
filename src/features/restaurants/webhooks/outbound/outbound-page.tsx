import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useRestaurantPermissionContext } from "@/hooks/use-permissions";
import { webhookIntegrationListOptions } from "@/server/api/webhook-integrations";
import type { WebhookIntegration } from "@/server/api/webhook-integrations/schema";
import { OutboundCard } from "./components/outbound-card";

export function OutboundEndpointsPage({ publicId }: { publicId: string }) {
	const { data: webhooks } = useSuspenseQuery(
		webhookIntegrationListOptions(publicId),
	);

	const { has } = useRestaurantPermissionContext(publicId);
	const isTableReservationEnabled = has("feature:table_reservation");

	const categories = useMemo(
		() => [
			{ id: "onboarding", label: "Onboarding", features: ["customer"] },
			{ id: "vouchers", label: "Vouchers", features: ["voucher"] },
			...(isTableReservationEnabled
				? [
						{
							id: "reservations",
							label: "Reservations",
							features: ["table_reservation"],
						},
					]
				: []),
		],
		[isTableReservationEnabled],
	);

	const groupedWebhooks = useMemo(() => {
		const groups: Record<string, WebhookIntegration[]> = {};
		for (const cat of categories) {
			groups[cat.id] = webhooks.filter((w: WebhookIntegration) =>
				cat.features.includes(w.feature),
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
							{items.map((webhook: WebhookIntegration) => (
								<OutboundCard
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
