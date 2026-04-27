import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { ApiKey, ApiKeyFormOutput } from "./schema";

export const getApiKeysFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const result = await apiRequest.get<ApiKey[]>(
			`${getApiBaseUrl()}/api/v2/api_keys`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { success: true, data: result.data };
	},
);

export const createApiKeyFn = createServerFn({ method: "POST" })
	.inputValidator((data: ApiKeyFormOutput) => data)
	.handler(async ({ data }) => {
		const result = await apiRequest.post<ApiKey>(
			`${getApiBaseUrl()}/api/v2/api_keys`,
			{
				headers: getAuthJsonHeaders(),
				json: { api_key: data },
			},
		);
		return { success: true, data: result.data };
	});

export const revealApiKeyFn = createServerFn({ method: "POST" })
	.inputValidator((data: { id: number; password: string }) => data)
	.handler(async ({ data: { id, password } }) => {
		const result = await apiRequest.post<{ token: string }>(
			`${getApiBaseUrl()}/api/v2/api_keys/${id}/reveal`,
			{
				headers: getAuthJsonHeaders(),
				json: { password },
			},
		);
		return { success: true, data: result.data };
	});

export const deleteApiKeyFn = createServerFn({ method: "POST" })
	.inputValidator((id: number) => id)
	.handler(async ({ data: id }) => {
		await apiRequest.delete(`${getApiBaseUrl()}/api/v2/api_keys/${id}`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});
