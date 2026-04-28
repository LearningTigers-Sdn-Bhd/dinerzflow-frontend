import { z } from "zod";

export const posConfigSchema = z.object({
	brand_name: z.string().nullable(),
	is_connected: z.boolean(),
	updated_at: z.string().nullable(),
	webhook_id: z.string().nullable().optional(),
});

export type PosConfig = z.infer<typeof posConfigSchema>;

export const updatePosConfigSchema = z.object({
	brand_name: z.enum(["loyverse", "eats365", "ai-order-pos", "xilnex"]),
	access_token: z.string().min(1, "Access token is required"),
});

export type UpdatePosConfig = z.infer<typeof updatePosConfigSchema>;
