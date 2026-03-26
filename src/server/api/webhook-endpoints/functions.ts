import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { WebhookEndpoint, WebhookEndpointDetail } from "./schema";

type WebhookEndpointsResponse = {
	success: boolean;
	data: WebhookEndpoint[];
};

type WebhookEndpointDetailResponse = {
	success: boolean;
	data: WebhookEndpointDetail;
};

export const getWebhookEndpointsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(async ({ data }): Promise<WebhookEndpoint[]> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/webhook_endpoints`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		const result = await response.json<WebhookEndpointsResponse>();
		return result.data ?? [];
	});

export const getWebhookEndpointDetailFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; slug: string }) => d)
	.handler(async ({ data }): Promise<WebhookEndpointDetail> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/webhook_endpoints/${data.slug}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		const result = await response.json<WebhookEndpointDetailResponse>();
		return result.data;
	});
