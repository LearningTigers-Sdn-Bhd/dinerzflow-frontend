import { z } from "zod";

const webhookFeatureSchema = z.enum([
	"customer",
	"voucher",
	"table_reservation",
]);

export const webhookIntegrationSchema = z.object({
	feature: webhookFeatureSchema,
	webhook_url: z.string().url().nullable().or(z.literal("")),
});

export type WebhookIntegration = z.infer<typeof webhookIntegrationSchema>;

export const updateWebhookIntegrationSchema = z.object({
	feature: webhookFeatureSchema,
	webhook_url: z.string().url("Must be a valid URL").or(z.literal("")),
});

export type UpdateWebhookIntegrationInput = z.infer<
	typeof updateWebhookIntegrationSchema
>;
