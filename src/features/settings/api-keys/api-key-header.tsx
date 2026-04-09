import { Key, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useApiKeyActions } from "./api-key-actions-context";

export function ApiKeyHeader() {
	const { openCreateModal, permissions } = useApiKeyActions();

	return (
		<Heading
			title="API Keys"
			description="Manage personal access tokens for external integrations."
			icon={Key}
		>
			{permissions.canManageApiKeys && (
				<Button onClick={openCreateModal} variant="headerPrimary">
					<Plus className="mr-2 h-4 w-4" />
					Create API Key
				</Button>
			)}
		</Heading>
	);
}
