import { z } from "zod";

export const parameterSchema = z.object({
	name: z.string(),
	type: z.string(),
	required: z.boolean(),
	description: z.string(),
	example: z.any().optional(),
	enum: z.array(z.string()).optional(),
	default: z.any().optional(),
});

export type Parameter = z.infer<typeof parameterSchema>;

export const voucherEndpointSchema = z.object({
	slug: z.string(),
	name: z.string(),
	description: z.string(),
	category: z.enum(["basic", "distributions", "redeems"]),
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

export type VoucherEndpoint = z.infer<typeof voucherEndpointSchema>;
