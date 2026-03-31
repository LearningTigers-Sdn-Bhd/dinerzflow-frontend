import { useSuspenseQuery } from "@tanstack/react-query";
import { webhookOutboundListOptions } from "@/server/api/webhook-outbounds";
import type { WebhookOutbound } from "@/server/api/webhook-outbounds/schema";
import { OutboundCard } from "./components/outbound-card";
import { OutboundHeading } from "./outbound-heading";

export function OutboundEndpointsPage({ publicId }: { publicId: string }) {
	const { data: webhooks } = useSuspenseQuery(
		webhookOutboundListOptions(publicId),
	);

	return (
		<div className="flex flex-col gap-8">
			<OutboundHeading />

			<div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
				{webhooks.map((webhook: WebhookOutbound) => (
					<OutboundCard
						key={webhook.feature}
						publicId={publicId}
						webhook={webhook}
					/>
				))}
			</div>
		</div>
	);
}
