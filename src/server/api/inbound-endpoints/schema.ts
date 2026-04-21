import { z } from "zod";

const parameterSchema = z.object({
	name: z.string(),
	type: z.string(),
	required: z.boolean(),
	description: z.string(),
	example: z.any().optional(),
	enum: z.array(z.string()).optional(),
	default: z.any().optional(),
});

export const inboundEndpointSchema = z.object({
	slug: z.string(),
	name: z.string(),
	description: z.string(),
	category: z.enum([
		"onboarding",
		"vouchers",
		"recommendations",
		"reservations",
	]),
	selection_mode: z.enum(["none", "single", "multi", "reference"]),
	method: z.enum(["GET", "POST", "PATCH", "PUT", "DELETE"]),
	path: z.string(),
	full_url: z.string(),
	payload_example: z.record(z.string(), z.any()).nullable(),
	optional_fields: z.array(z.string()).optional(),
	path_params: z.array(parameterSchema).optional(),
	query_params: z.array(parameterSchema).optional(),
	response_scenarios: z.array(
		z.object({
			label: z.string(),
			body: z.record(z.string(), z.any()),
		}),
	),
});

export type InboundEndpoint = z.infer<typeof inboundEndpointSchema>;

const liveContextItemSchema = z.object({
	public_id: z.string(),
	name: z.string(),
	code: z.string().optional(),
	description: z.string().nullable().optional(),
});

export const voucherContextSchema = z.object({
	active_vouchers: z.array(liveContextItemSchema.extend({ code: z.string() })),
});

export type VoucherContext = z.infer<typeof voucherContextSchema>;

export const inboundEndpointContextSchema = z
	.object({
		active_vouchers: z
			.array(liveContextItemSchema.extend({ code: z.string() }))
			.optional(),
		custom_labels: z.array(liveContextItemSchema).optional(),
	})
	.optional();

export const inboundEndpointDetailSchema = inboundEndpointSchema.extend({
	context: inboundEndpointContextSchema,
});

export type InboundEndpointDetail = z.infer<typeof inboundEndpointDetailSchema>;
