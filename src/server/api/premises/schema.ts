import { z } from "zod";

export const premiseSearchDefaults = {
	page: 1,
	per_page: 10,
	status: "active",
	active_status: "all",
	sort_by: "created_at",
	sort_order: "desc",
} as const;

export const premiseSchema = z.object({
	id: z.number(),
	public_id: z.string(),
	slug: z.string(),
	name: z.string(),
	description: z.string().nullable(),
	active_status: z.boolean(),
	payment_status: z.boolean(),
	webhook_url: z.string().url().nullable(),
	deleted_at: z.string().nullable(),
	created_at: z.string(),
	updated_at: z.string(),
	current_user_role: z
		.enum([
			"super_admin",
			"admin",
			"premise_owner",
			"premise_admin",
			"premise_member",
		])
		.nullable()
		.optional(),
});

export type Premise = z.infer<typeof premiseSchema>;

export const premiseFormSchema = z.object({
	name: z.string().min(1, "Name is required"),
	slug: z.string().min(1, "Slug is required"),
	description: z.string().optional().nullable(),
	active_status: z.boolean().default(true),
	webhook_url: z.string().url().optional().nullable().or(z.literal("")),
});

export type PremiseFormValues = z.infer<typeof premiseFormSchema>;

export const premiseSearchSchema = z.object({
	page: z.number().catch(premiseSearchDefaults.page),
	per_page: z.number().catch(premiseSearchDefaults.per_page),
	q: z.string().optional(),
	status: z
		.enum(["active", "archived", "all"])
		.catch(premiseSearchDefaults.status),
	active_status: z
		.enum(["active", "inactive", "all"])
		.catch(premiseSearchDefaults.active_status),
	sort_by: z.string().catch(premiseSearchDefaults.sort_by),
	sort_order: z.enum(["asc", "desc"]).catch(premiseSearchDefaults.sort_order),
});

export type PremiseSearch = z.infer<typeof premiseSearchSchema>;
