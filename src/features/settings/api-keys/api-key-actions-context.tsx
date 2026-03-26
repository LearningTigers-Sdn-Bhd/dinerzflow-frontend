import { createFeatureContext } from "@/lib/create-feature-context";
import type { ApiKey } from "@/server/api/api-keys/schema";

export type ApiKeyPermissions = {
	canManageApiKeys: boolean;
};

export type ApiKeyActionsContextValue = {
	openCreateModal: () => void;
	openRevealModal: (apiKey: ApiKey) => void;
	openDeleteConfirm: (apiKey: ApiKey) => void;
	openBulkDeleteConfirm: (ids: number[]) => void;
	permissions: ApiKeyPermissions;
};

export const [useApiKeyActions, ApiKeyActionsProvider] =
	createFeatureContext<ApiKeyActionsContextValue>("ApiKeyActions");
