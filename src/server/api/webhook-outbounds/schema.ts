import { z } from "zod";

export const webhookOutboundSchema = z.object({
	feature: z.enum(["customer", "voucher", "table_reservation"]),
	webhook_url: z.string().url().nullable().or(z.literal("")),
});

export type WebhookOutbound = z.infer<typeof webhookOutboundSchema>;

export const updateWebhookOutboundSchema = z.object({
	feature: z.enum(["customer", "voucher", "table_reservation"]),
	webhook_url: z.string().url("Must be a valid URL").min(1, "URL is required"),
});

export type UpdateWebhookOutboundInput = z.infer<
	typeof updateWebhookOutboundSchema
>;
