import { z } from "zod";

export const restaurantMemberSearchDefaults = {
	page: 1,
	per_page: 10,
	sort_by: "created_at",
	sort_order: "desc",
	role: "all",
} as const;

export const restaurantMemberSchema = z.object({
	id: z.number(),
	restaurant_id: z.string(),
	user_id: z.number(),
	role: z.enum(["owner", "admin", "member"]),
	created_at: z.string(),
	updated_at: z.string(),
	user: z.object({
		id: z.number(),
		name: z.string(),
		email: z.string(),
		phone_number: z.string().nullable().optional(),
		role: z.string().optional(),
	}),
});

export type RestaurantMember = z.infer<typeof restaurantMemberSchema>;

export const restaurantMemberFormSchema = z.object({
	email: z.string().email("Invalid email address"),
	role: z.enum(["owner", "admin", "member"]),
});

export type RestaurantMemberFormValues = z.infer<
	typeof restaurantMemberFormSchema
>;

export const restaurantMemberSearchSchema = z.object({
	page: z.coerce
		.number()
		.default(restaurantMemberSearchDefaults.page)
		.catch(restaurantMemberSearchDefaults.page),
	per_page: z.coerce
		.number()
		.default(restaurantMemberSearchDefaults.per_page)
		.catch(restaurantMemberSearchDefaults.per_page),
	q: z.string().optional(),
	sort_by: z
		.string()
		.default(restaurantMemberSearchDefaults.sort_by)
		.catch(restaurantMemberSearchDefaults.sort_by),
	sort_order: z
		.enum(["asc", "desc"])
		.default(restaurantMemberSearchDefaults.sort_order)
		.catch(restaurantMemberSearchDefaults.sort_order),
	role: z
		.enum(["all", "owner", "admin", "member"])
		.default(restaurantMemberSearchDefaults.role)
		.catch(restaurantMemberSearchDefaults.role),
});

export type RestaurantMemberSearch = z.infer<
	typeof restaurantMemberSearchSchema
>;
