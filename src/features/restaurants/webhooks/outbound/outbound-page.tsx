import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useRestaurantFeatures } from "@/features/restaurants/hooks/use-restaurant-features";
import { webhookOutboundListOptions } from "@/server/api/webhook-outbounds";
import type { WebhookOutbound } from "@/server/api/webhook-outbounds/schema";
import { OutboundCard } from "./components/outbound-card";

export function OutboundEndpointsPage({ publicId }: { publicId: string }) {
	const { data: webhooks } = useSuspenseQuery(
		webhookOutboundListOptions(publicId),
	);

	const { isTableReservationEnabled } = useRestaurantFeatures(publicId);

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
		const groups: Record<string, WebhookOutbound[]> = {};
		for (const cat of categories) {
			groups[cat.id] = webhooks.filter((w) => cat.features.includes(w.feature));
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
							<h3 className="text-lg font-semibold capitalize tracking-tight">
								{category.label}
							</h3>
							<div className="h-px flex-1 bg-border" />
						</div>

						<div className="flex flex-col gap-6">
							{items.map((webhook: WebhookOutbound) => (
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
