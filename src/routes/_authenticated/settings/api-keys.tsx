import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { useMemo } from "react";
import { toast } from "sonner";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { ApiKeyActionsProvider } from "@/features/settings/api-keys/api-key-actions-context";
import { ApiKeyHeader } from "@/features/settings/api-keys/api-key-header";
import { ApiKeyTable } from "@/features/settings/api-keys/api-key-table";
import { CreateApiKeyModal } from "@/features/settings/api-keys/modal/create-api-key-modal";
import { RevealApiKeyModal } from "@/features/settings/api-keys/modal/reveal-api-key-modal";
import { useModal } from "@/hooks/use-modal";
import {
	apiKeyListQueryOptions,
	apiKeySearchSchema,
	deleteApiKey,
} from "@/server/api/api-keys";
import type { ApiKey } from "@/server/api/api-keys/schema";

export const Route = createFileRoute("/_authenticated/settings/api-keys")({
	validateSearch: zodValidator(apiKeySearchSchema),
	loader: ({ context: { queryClient } }) =>
		queryClient.ensureQueryData(apiKeyListQueryOptions()),
	head: () => ({
		meta: [
			{
				title: "[API Keys] | DinerzFlow",
			},
		],
	}),
	component: ApiKeysPageComponent,
});

function ApiKeysPageComponent() {
	const search = Route.useSearch();
	const { open } = useModal();

	const { data: apiKeys } = useSuspenseQuery(apiKeyListQueryOptions());

	const apiKeyActions = useMemo(
		() => ({
			openCreateModal: () => {
				open({
					title: "Create API Key",
					description: "Add a new API key for external integrations.",
					Content: CreateApiKeyModal,
					payload: {},
				});
			},
			openRevealModal: (apiKey: ApiKey) => {
				open({
					title: "Reveal API Key",
					Content: RevealApiKeyModal,
					payload: { apiKey },
				});
			},
			openDeleteConfirm: (apiKey: ApiKey) => {
				open({
					title: "Revoke API Key?",
					description: `Are you sure you want to revoke "${apiKey.name}"? Any applications using this key will immediately lose access.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Revoke",
						onConfirm: async () => {
							await deleteApiKey(apiKey.id);
							toast.success("API Key revoked successfully");
						},
					},
				});
			},
			openBulkDeleteConfirm: (ids: number[]) => {
				open({
					title: "Revoke Selected API Keys?",
					description: `Are you sure you want to revoke ${ids.length} selected API key${ids.length > 1 ? "s" : ""}? This action cannot be undone.`,
					size: "sm",
					Content: ConfirmModal,
					payload: {
						variant: "destructive",
						confirmLabel: "Revoke Selected",
						onConfirm: async () => {
							await Promise.all(ids.map((id) => deleteApiKey(id)));
							toast.success("Selected API keys revoked successfully");
						},
					},
				});
			},
		}),
		[open],
	);

	return (
		<ApiKeyActionsProvider
			value={{
				...apiKeyActions,
				permissions: {
					canManageApiKeys: true, // Assuming all authenticated users can manage their own keys
				},
			}}
		>
			<div className="space-y-8">
				<ApiKeyHeader />
				<ApiKeyTable data={apiKeys} search={search} />
			</div>
		</ApiKeyActionsProvider>
	);
}
