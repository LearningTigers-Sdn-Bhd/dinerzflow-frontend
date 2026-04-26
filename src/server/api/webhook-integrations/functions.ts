import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import {
	type UpdateWebhookIntegrationInput,
	type WebhookIntegration,
	webhookIntegrationSchema,
} from "./schema";

export const getWebhookIntegrationsFn = createServerFn({ method: "GET" })
	.inputValidator((data: { publicId: string }) => data)
	.handler(async ({ data }): Promise<WebhookIntegration[]> => {
		const searchParams = new URLSearchParams({ restaurant_id: data.publicId });
		const result = await apiRequest.get<WebhookIntegration[]>(
			`${getApiBaseUrl()}/api/v2/webhook-integrations?${searchParams}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);

		return (result.data ?? []).map((integration) =>
			webhookIntegrationSchema.parse(integration),
		);
	});

export const updateWebhookIntegrationFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { publicId: string; data: UpdateWebhookIntegrationInput }) => data,
	)
	.handler(async ({ data }): Promise<{ data: WebhookIntegration }> => {
		const searchParams = new URLSearchParams({ restaurant_id: data.publicId });
		const result = await apiRequest.put<WebhookIntegration>(
			`${getApiBaseUrl()}/api/v2/webhook-integrations/${data.data.feature}?${searchParams}`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					webhook_integration: {
						webhook_url: data.data.webhook_url,
					},
				},
			},
		);

		return {
			data: webhookIntegrationSchema.parse(result.data),
		};
	});
