import { z } from "zod";

export const DEFAULT_RESTAURANT_TIMEZONE = "Asia/Kuala_Lumpur";

export const restaurantSearchDefaults = {
	page: 1,
	per_page: 10,
	status: "active",
	active_status: "all",
	sort_by: "created_at",
	sort_order: "desc",
} as const;

export const customLabelSchema = z.object({
	id: z.number(),
	label: z.string(),
	payload: z.string(),
	created_at: z.string(),
	updated_at: z.string(),
});

export type CustomLabel = z.infer<typeof customLabelSchema>;

export const restaurantSchema = z.object({
	id: z.number(),
	public_id: z.string(),
	slug: z.string(),
	name: z.string(),
	description: z.string().nullable(),
	timezone: z.string().default(DEFAULT_RESTAURANT_TIMEZONE),
	active_status: z.boolean(),
	payment_status: z.boolean(),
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
	custom_labels: z.array(customLabelSchema).optional(),
	features: z
		.array(
			z.object({
				id: z.number(),
				feature: z.string(),
				config: z.record(z.string(), z.any()).optional(),
			}),
		)
		.optional(),
	overview: z
		.object({
			metrics: z.object({
				bookings: z.number().nullable(),
				active_vouchers: z.number(),
				new_customers: z.number(),
			}),
			recent_activity: z.array(
				z.discriminatedUnion("type", [
					z.object({
						type: z.literal("customer_log"),
						customer_name: z.string(),
						action_name: z.string(),
						action_description: z.string().nullable(),
						timestamp: z.string(),
					}),
					z.object({
						type: z.literal("voucher_redemption"),
						customer_name: z.string(),
						voucher_name: z.string(),
						voucher_code: z.string(),
						action: z.literal("redeemed"),
						timestamp: z.string(),
					}),
				]),
			),
		})
		.optional(),
});

export type Restaurant = z.infer<typeof restaurantSchema>;

export const restaurantFormSchema = z
	.object({
		name: z.string().min(1, "Name is required"),
		slug: z.string().optional().nullable(),
		description: z.string().optional().nullable(),
		timezone: z.string().trim().min(1).default(DEFAULT_RESTAURANT_TIMEZONE),
		active_status: z.boolean().default(true),
		custom_labels_attributes: z
			.array(
				z.object({
					id: z.number().optional(),
					label: z.string().min(1, "Label is required"),
					_destroy: z.boolean().optional(),
					_key: z.string().optional(),
				}),
			)
			.max(10, "A maximum of 10 custom labels are allowed")
			.optional(),
		restaurant_features_attributes: z
			.array(
				z.object({
					id: z.number().optional(),
					feature: z.string(),
					_destroy: z.boolean().optional(),
				}),
			)
			.optional(),
	})
	.transform((data) => {
		// Mapping to restaurant_features_attributes is handled in the form component.

		return {
			...data,
			timezone: data.timezone || DEFAULT_RESTAURANT_TIMEZONE,
			slug: data.slug?.trim().toLowerCase(),
		};
	});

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
