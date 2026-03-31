import { Webhook } from "lucide-react";
import { Heading } from "@/components/ui/heading";

export function EndpointsHeading() {
	return (
		<Heading
			title="Inbound Webhook Endpoints"
			description="Manage and explore available webhook endpoints for n8n and other external integrations."
			icon={Webhook}
		/>
	);
}
