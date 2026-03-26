import { z } from "zod";

export const ApiKeySchema = z.object({
	id: z.number(),
	name: z.string(),
	key_prefix: z.string(),
	expired_at: z.string().nullable(),
	last_used_at: z.string().nullable(),
	created_at: z.string(),
	token: z.string().optional(), // Only present immediately after creation or reveal
});

export type ApiKey = z.infer<typeof ApiKeySchema>;

export const apiKeyFormSchema = z.object({
	name: z.string().min(1, "Name is required"),
	expired_at: z.string().optional().nullable(),
});

export type ApiKeyFormInput = z.input<typeof apiKeyFormSchema>;
export type ApiKeyFormOutput = z.output<typeof apiKeyFormSchema>;

export const apiKeySearchSchema = z.object({
	page: z.coerce.number().min(1).default(1),
	per_page: z.coerce.number().min(1).max(100).default(15),
});

export type ApiKeySearch = z.infer<typeof apiKeySearchSchema>;

export const apiKeySearchDefaults: ApiKeySearch = {
	page: 1,
	per_page: 15,
};
