import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PosConfig, UpdatePosConfig } from "./schema";

export const getPosConfigFn = createServerFn({ method: "GET" })
	.inputValidator((data: string) => data)
	.handler(async ({ data: restaurantId }): Promise<PosConfig> => {
		const result = await apiRequest.get<PosConfig>(
			`${getApiBaseUrl()}/api/v2/restaurants/${restaurantId}/pos-integrations/config`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return result.data;
	});

export const updatePosConfigFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; config: UpdatePosConfig }) => data,
	)
	.handler(async ({ data }): Promise<PosConfig> => {
		const result = await apiRequest.put<PosConfig>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/pos-integrations/config`,
			{
				json: data.config,
				headers: getAuthJsonHeaders(),
			},
		);
		return result.data;
	});

export const healthCheckFn = createServerFn({ method: "POST" })
	.inputValidator((data: string) => data)
	.handler(
		async ({
			data: restaurantId,
		}): Promise<{ is_connected: boolean; message: string }> => {
			const result = await apiRequest.post<{
				is_connected: boolean;
				message: string;
			}>(
				`${getApiBaseUrl()}/api/v2/restaurants/${restaurantId}/pos-integrations/health-check`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			return result.data;
		},
	);

export type CustomerSyncType = "push" | "pull" | "all" | "delete";

export const syncCustomersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; type: string }) => data)
	.handler(async ({ data }): Promise<{ message: string }> => {
		const result = await apiRequest.post<{ message: string }>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/pos-integrations/sync-customers?to=${data.type}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return result.data;
	});

export const toggleWebhooksFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; enabled: boolean }) => data)
	.handler(async ({ data }): Promise<{ message: string }> => {
		const result = await apiRequest.post<{ message: string }>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/pos-integrations/toggle-webhooks`,
			{
				json: { enabled: data.enabled },
				headers: getAuthJsonHeaders(),
			},
		);
		return result.data;
	});

export const toggleFeatureWebhookFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; feature: string; enabled: boolean }) => data,
	)
	.handler(async ({ data }): Promise<{ message: string }> => {
		const featureParam = `?feature=${data.feature}`;
		const baseUrl = `${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/pos-integrations`;

		if (data.enabled) {
			const result = await apiRequest.post<{ message: string }>(
				`${baseUrl}/subscribe-realtime${featureParam}`,
				{ headers: getAuthJsonHeaders() },
			);
			return result.data;
		}

		const result = await apiRequest.delete<{ message: string }>(
			`${baseUrl}/unsubscribe-realtime${featureParam}`,
			{ headers: getAuthJsonHeaders() },
		);
		return result.data;
	});
