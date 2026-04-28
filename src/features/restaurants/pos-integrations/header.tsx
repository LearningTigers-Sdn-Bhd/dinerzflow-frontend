import { CheckCircle, PlugZap, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Heading } from "@/components/ui/heading";
import { usePosIntegrationContext } from "./context-provider";

export function PosIntegrationsHeader() {
	const { config } = usePosIntegrationContext();

	return (
		<Heading
			title="POS Integrations"
			description="Manage your Point of Sale integration and synchronize data between systems."
			icon={PlugZap}
			badge={
				config.is_connected ? (
					<Badge variant="default" className="gap-1">
						<CheckCircle className="h-3 w-3" />
						Connected
					</Badge>
				) : (
					<Badge variant="secondary" className="gap-1">
						<XCircle className="h-3 w-3" />
						Disconnected
					</Badge>
				)
			}
		/>
	);
}
