import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { ApiKey, ApiKeyFormOutput } from "./schema";

export const getApiKeysFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const response = await ky.get(`${getApiBaseUrl()}/api/v1/api_keys`, {
			headers: getAuthJsonHeaders(),
		});
		const data = await response.json<ApiKey[]>();
		return { success: true, data };
	},
);

export const createApiKeyFn = createServerFn({ method: "POST" })
	.inputValidator((data: ApiKeyFormOutput) => data)
	.handler(async ({ data }) => {
		const response = await ky.post(`${getApiBaseUrl()}/api/v1/api_keys`, {
			headers: getAuthJsonHeaders(),
			json: { api_key: data },
		});
		const result = await response.json<ApiKey>();
		return { success: true, data: result };
	});

export const revealApiKeyFn = createServerFn({ method: "POST" })
	.inputValidator((data: { id: number; password: string }) => data)
	.handler(async ({ data: { id, password } }) => {
		const response = await ky.post(
			`${getApiBaseUrl()}/api/v1/api_keys/${id}/reveal`,
			{
				headers: getAuthJsonHeaders(),
				json: { password },
			},
		);
		const result = await response.json<{ token: string }>();
		return { success: true, data: result };
	});

export const deleteApiKeyFn = createServerFn({ method: "POST" })
	.inputValidator((id: number) => id)
	.handler(async ({ data: id }) => {
		await ky.delete(`${getApiBaseUrl()}/api/v1/api_keys/${id}`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});
