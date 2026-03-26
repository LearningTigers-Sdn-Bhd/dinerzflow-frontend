import { z } from "zod";

export const webhookEndpointSchema = z.object({
	slug: z.string(),
	name: z.string(),
	description: z.string(),
	category: z.enum(["onboarding", "vouchers", "reservations"]),
	selection_mode: z.enum(["none", "single", "multi", "reference"]),
	method: z.enum(["GET", "POST", "PATCH", "PUT", "DELETE"]),
	path: z.string(),
	full_url: z.string(),
	payload_example: z.record(z.string(), z.any()),
	optional_fields: z.array(z.string()).optional(),
	response_scenarios: z.array(
		z.object({
			label: z.string(),
			body: z.record(z.string(), z.any()),
		}),
	),
});

export type WebhookEndpoint = z.infer<typeof webhookEndpointSchema>;

export const voucherContextSchema = z.object({
	active_vouchers: z.array(
		z.object({
			public_id: z.string(),
			name: z.string(),
			code: z.string(),
			description: z.string().nullable(),
		}),
	),
});

export type VoucherContext = z.infer<typeof voucherContextSchema>;

export const webhookEndpointDetailSchema = webhookEndpointSchema.extend({
	context: z
		.object({
			active_vouchers: z.array(
				z.object({
					public_id: z.string(),
					name: z.string(),
					code: z.string(),
					description: z.string().nullable(),
				}),
			),
		})
		.optional(),
});

export type WebhookEndpointDetail = z.infer<typeof webhookEndpointDetailSchema>;
