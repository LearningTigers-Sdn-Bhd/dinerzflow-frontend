import { Webhook } from "lucide-react";
import { Heading } from "@/components/ui/heading";

export function OutboundHeading() {
	return (
		<Heading
			title="Outbound Webhooks"
			description="Configure external URLs to receive real-time updates when events occur in your restaurant."
			icon={Webhook}
		/>
	);
}
