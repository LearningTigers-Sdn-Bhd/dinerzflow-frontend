import { z } from "zod";

export const restaurantSearchDefaults = {
	page: 1,
	per_page: 10,
	status: "active",
	active_status: "all",
	sort_by: "created_at",
	sort_order: "desc",
} as const;

export const restaurantSchema = z.object({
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
			"restaurant_owner",
			"restaurant_admin",
			"restaurant_member",
		])
		.nullable()
		.optional(),
});

export type Restaurant = z.infer<typeof restaurantSchema>;

export const restaurantFormSchema = z
	.object({
		name: z.string().min(1, "Name is required"),
		slug: z.string().min(1, "Slug is required"),
		description: z.string().optional().nullable(),
		active_status: z.boolean().default(true),
		webhook_url: z.string().url().optional().nullable().or(z.literal("")),
	})
	.transform((data) => ({
		...data,
		slug: data.slug.trim().toLowerCase(),
		webhook_url: data.webhook_url === "" ? null : data.webhook_url,
	}));

export type RestaurantFormValues = z.input<typeof restaurantFormSchema>;
export type RestaurantFormOutput = z.output<typeof restaurantFormSchema>;

export const restaurantSearchSchema = z.object({
	page: z.coerce
		.number()
		.default(restaurantSearchDefaults.page)
		.catch(restaurantSearchDefaults.page),
	per_page: z.coerce
		.number()
		.default(restaurantSearchDefaults.per_page)
		.catch(restaurantSearchDefaults.per_page),
	q: z.string().optional(),
	status: z
		.enum(["active", "archived", "all"])
		.default(restaurantSearchDefaults.status)
		.catch(restaurantSearchDefaults.status),
	active_status: z
		.enum(["active", "inactive", "all"])
		.default(restaurantSearchDefaults.active_status)
		.catch(restaurantSearchDefaults.active_status),
	sort_by: z
		.string()
		.default(restaurantSearchDefaults.sort_by)
		.catch(restaurantSearchDefaults.sort_by),
	sort_order: z
		.enum(["asc", "desc"])
		.default(restaurantSearchDefaults.sort_order)
		.catch(restaurantSearchDefaults.sort_order),
});

export type RestaurantSearch = z.infer<typeof restaurantSearchSchema>;
