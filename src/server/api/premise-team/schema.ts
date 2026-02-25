import { z } from "zod";

export const premiseMemberSchema = z.object({
	id: z.number(),
	premise_id: z.number(),
	user_id: z.number(),
	role: z.enum(["owner", "admin", "member"]),
	created_at: z.string(),
	updated_at: z.string(),
	user_details: z.object({
		name: z.string(),
		email: z.string(),
	}),
});

export type PremiseMember = z.infer<typeof premiseMemberSchema>;

export const premiseMemberFormSchema = z.object({
	email: z.string().email("Invalid email address"),
	role: z.enum(["owner", "admin", "member"]),
});

export type PremiseMemberFormValues = z.infer<typeof premiseMemberFormSchema>;

export const premiseMemberSearchSchema = z.object({
	page: z.number().catch(1),
	per_page: z.number().catch(10),
	q: z.string().optional(),
	sort_by: z.string().catch("created_at"),
	sort_order: z.enum(["asc", "desc"]).catch("desc"),
	role: z.enum(["all", "owner", "admin", "member"]).catch("all"),
});

export type PremiseMemberSearch = z.infer<typeof premiseMemberSearchSchema>;

export const premiseMemberSearchDefaults: PremiseMemberSearch = {
	page: 1,
	per_page: 10,
	sort_by: "created_at",
	sort_order: "desc",
	role: "all",
};
