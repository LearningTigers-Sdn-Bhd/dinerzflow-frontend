import { Webhook } from "lucide-react";
import { Heading } from "@/components/ui/heading";

interface WebhookHeadingProps {
	type: "inbound" | "outbound";
}

export function WebhookHeading({ type }: WebhookHeadingProps) {
	const content = {
		inbound: {
			title: "Inbound Webhook Endpoints",
			description:
				"Manage and explore available webhook endpoints for n8n and other external integrations.",
		},
		outbound: {
			title: "Outbound Webhooks",
			description:
				"Configure external URLs to receive real-time updates when events occur in your restaurant.",
		},
	};

	return (
		<Heading
			title={content[type].title}
			description={content[type].description}
			icon={Webhook}
		/>
	);
}
