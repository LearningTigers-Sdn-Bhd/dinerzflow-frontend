import { z } from "zod";

export const DEFAULT_RESTAURANT_TIMEZONE = "Asia/Kuala_Lumpur";

export const restaurantSearchDefaults = {
	page: 1,
	per_page: 10,
	lifecycle_state: "active",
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

export const restaurantFeatureNameSchema = z.enum([
	"table_reservation",
	"surprise_mechanics",
	"pos_system_integration",
	"native_pos",
]);

export const posSystemBrandNameSchema = z.enum([
	"eats365",
	"ai-order-pos",
	"xilnex",
]);

export const posSystemFeatureConfigSchema = z.object({
	domain_name: z.string().default(""),
	brand_name: z.union([posSystemBrandNameSchema, z.literal("")]).default(""),
});

const percentageSchema = z
	.number()
	.min(0, "Must be 0 or more")
	.max(100, "Must be 100 or less");

export const nativePosFeatureConfigSchema = z.object({
	service_charge_rate: percentageSchema.default(0),
	tax_rate: percentageSchema.default(0),
	cash_rounding: z.boolean().default(true),
	qr_ordering: z.boolean().default(false),
	qr_auto_accept: z.boolean().default(false),
	qr_pay_first: z.boolean().default(false),
});

const restaurantFeatureFormSchema = z.object({
	table_reservation: z.object({
		enabled: z.boolean().default(false),
	}),
	surprise_mechanics: z.object({
		enabled: z.boolean().default(false),
	}),
	pos_system_integration: z.object({
		enabled: z.boolean().default(false),
		config: posSystemFeatureConfigSchema,
	}),
	native_pos: z.object({
		enabled: z.boolean().default(false),
		config: nativePosFeatureConfigSchema,
	}),
});

export type CustomLabel = z.infer<typeof customLabelSchema>;

export const restaurantSchema = z.object({
	id: z.string(),
	slug: z.string(),
	name: z.string(),
	description: z.string().nullable(),
	timezone: z.string().default(DEFAULT_RESTAURANT_TIMEZONE),
	lifecycle_state: z.enum(["active", "archived", "purged"]).default("active"),
	payment_status: z.boolean(),
	created_at: z.string(),
	updated_at: z.string(),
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

const restaurantMutationBaseSchema = z.object({
	name: z.string().min(1, "Name is required"),
	slug: z.string().optional().nullable(),
	description: z.string().optional().nullable(),
	timezone: z.string().trim().min(1).default(DEFAULT_RESTAURANT_TIMEZONE),
	lifecycle_state: z.enum(["active", "archived", "purged"]).default("active"),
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
});

export const restaurantMutationSchema = restaurantMutationBaseSchema.transform(
	(data) => ({
		...data,
		timezone: data.timezone || DEFAULT_RESTAURANT_TIMEZONE,
		slug: data.slug?.trim().toLowerCase(),
	}),
);

export const restaurantFeatureDetailSchema = z.object({
	feature: restaurantFeatureNameSchema,
	enabled: z.boolean(),
	config: z.record(z.string(), z.any()).nullable(),
});

export const restaurantFeatureSummarySchema = z.object({
	feature: restaurantFeatureNameSchema,
	enabled: z.boolean(),
});

export const restaurantFormSchema = restaurantMutationBaseSchema
	.extend({
		features: restaurantFeatureFormSchema,
	})
	.superRefine((data, ctx) => {
		if (!data.features.pos_system_integration.enabled) return;

		if (!data.features.pos_system_integration.config.domain_name.trim()) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Domain name is required",
				path: ["features", "pos_system_integration", "config", "domain_name"],
			});
		}

		if (!data.features.pos_system_integration.config.brand_name) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Brand name is required",
				path: ["features", "pos_system_integration", "config", "brand_name"],
			});
		}
	})
	.transform((data) => {
		return {
			...data,
			timezone: data.timezone || DEFAULT_RESTAURANT_TIMEZONE,
			slug: data.slug?.trim().toLowerCase(),
		};
	});

export type RestaurantFormValues = z.input<typeof restaurantFormSchema>;
export type RestaurantFormOutput = z.output<typeof restaurantFormSchema>;
export type RestaurantMutationOutput = z.output<
	typeof restaurantMutationSchema
>;
export type RestaurantFeatureDetail = z.infer<
	typeof restaurantFeatureDetailSchema
>;
export type RestaurantFeatureSummary = z.infer<
	typeof restaurantFeatureSummarySchema
>;
export type RestaurantFeatureName = z.infer<typeof restaurantFeatureNameSchema>;
export type PosSystemBrandName = z.infer<typeof posSystemBrandNameSchema>;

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
	lifecycle_state: z
		.enum(["active", "archived", "all"])
		.default(restaurantSearchDefaults.lifecycle_state)
		.catch(restaurantSearchDefaults.lifecycle_state),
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
