import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import {
	createApiKeyFn,
	deleteApiKeyFn,
	getApiKeysFn,
	revealApiKeyFn,
} from "./functions";
import type { ApiKey, ApiKeyFormOutput } from "./schema";

export * from "./schema";

export const apiKeyKeys = {
	all: ["api-keys"] as const,
	lists: () => [...apiKeyKeys.all, "list"] as const,
	list: () => [...apiKeyKeys.lists()] as const,
};

export const apiKeyListQueryOptions = () =>
	queryOptions({
		queryKey: apiKeyKeys.list(),
		queryFn: async () => {
			const result = await getApiKeysFn();
			return result.data as ApiKey[];
		},
	});

export async function createApiKey(values: ApiKeyFormOutput) {
	const { queryClient } = getContext();
	const result = await createApiKeyFn({ data: values });
	queryClient.invalidateQueries({ queryKey: apiKeyKeys.lists() });
	return result.data; // This is the ApiKey object with the token
}

export async function revealApiKey(id: number, password: string) {
	const result = await revealApiKeyFn({ data: { id, password } });
	return result.data.token;
}

export async function deleteApiKey(id: number) {
	const { queryClient } = getContext();
	const result = await deleteApiKeyFn({ data: id });
	queryClient.invalidateQueries({ queryKey: apiKeyKeys.lists() });
	return result;
}
