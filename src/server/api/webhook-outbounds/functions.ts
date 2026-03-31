import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { UpdateWebhookOutboundInput, WebhookOutbound } from "./schema";

export const getWebhookOutboundsFn = createServerFn({ method: "POST" })
	.inputValidator((d: { publicId: string }) => d)
	.handler(async ({ data }): Promise<{ data: WebhookOutbound[] }> => {
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.publicId}/outbound_endpoints`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const updateWebhookOutboundFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { publicId: string; data: UpdateWebhookOutboundInput }) => d,
	)
	.handler(async ({ data }): Promise<{ data: WebhookOutbound }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.publicId}/outbound_endpoints`,
				{
					headers: getAuthJsonHeaders(),
					json: { outbound_webhook: data.data },
				},
			)
			.json();
	});
