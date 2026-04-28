import { z } from "zod";

export const customerSearchDefaults = {
	page: 1,
	per_page: 10,
	lifecycle_state: "active",
	sort_by: "loyalty_points",
	sort_order: "desc",
} as const;

export const customerLabelSchema = z.object({
	id: z.number(),
	custom_label_id: z.number(),
	label: z.string(),
	payload: z.string().nullable(),
	value: z.string().nullable(),
});

export const customerReviewSchema = z.object({
	message: z.string().nullable(),
	proof_img_url: z.string().nullable(),
	completed_at: z.string().nullable(),
	star: z.number().int().nullable(),
});

export const customerReviewItemSchema = z.object({
	id: z.number().int(),
	message: z.string().nullable(),
	proof_img_url: z.string().nullable(),
	completed_at: z.string().nullable(),
	star: z.number().int().nullable(),
	created_at: z.string(),
	updated_at: z.string(),
});

export const customerLoyaltyPointsSummarySchema = z.object({
	current_points: z.number().int(),
	lifetime_earned_points: z.number().int(),
	lifetime_redeemed_points: z.number().int(),
	lifetime_expired_points: z.number().int(),
});

const customerLoyaltyPointsMetadataValueSchema = z.union([
	z.string(),
	z.number(),
	z.boolean(),
	z.null(),
]);

export const customerLoyaltyPointsTransactionSchema = z.object({
	id: z.number().int(),
	reference_id: z.string(),
	transaction_type: z.enum(["earned", "redeemed", "expired", "adjusted"]),
	points: z.number().int(),
	note: z.string().nullable(),
	metadata: z
		.record(z.string(), customerLoyaltyPointsMetadataValueSchema)
		.default({}),
	created_at: z.string(),
});

export const customerLoyaltyPointsSchema = z.object({
	summary: customerLoyaltyPointsSummarySchema,
	transactions: z.array(customerLoyaltyPointsTransactionSchema).default([]),
});

export const customerSchema = z.object({
	id: z.string(),
	name: z.string(),
	email: z.string().nullable(),
	phone: z.string().nullable(),
	gender: z.enum(["male", "female", "other"]).nullable(),
	age: z.number().nullable(),
	birth_date: z.string().nullable(),
	current_loyalty_points: z.number().int().default(0),
	is_completed_review: z.boolean(),
	customer_review: customerReviewSchema.nullable().default(null),
	lifecycle_state: z.enum(["active", "archived", "purged"]).default("active"),
	created_at: z.string(),
	updated_at: z.string(),
	labels: z.array(customerLabelSchema).default([]),
	synced_ids: z
		.array(
			z.object({
				brand_name: z.string(),
				external_id: z.string(),
			}),
		)
		.optional()
		.default([]),
});

export type CustomerLabel = z.infer<typeof customerLabelSchema>;
export type CustomerReview = z.infer<typeof customerReviewSchema>;
export type CustomerReviewItem = z.infer<typeof customerReviewItemSchema>;
export type CustomerLoyaltyPointsSummary = z.infer<
	typeof customerLoyaltyPointsSummarySchema
>;
export type CustomerLoyaltyPointsTransaction = z.infer<
	typeof customerLoyaltyPointsTransactionSchema
>;
export type CustomerLoyaltyPoints = z.infer<typeof customerLoyaltyPointsSchema>;
export type Customer = z.infer<typeof customerSchema>;

export const customerExportSchema = z.object({
	id: z.number().int(),
	filename: z.string(),
	created_at: z.string(),
});

export type CustomerExport = z.infer<typeof customerExportSchema>;

export const customerForFieldSchema = z.object({
	public_id: z.string(),
	name: z.string(),
	phone: z.string().nullable(),
	email: z.string().nullable(),
});

export type CustomerForField = z.infer<typeof customerForFieldSchema>;

export const customerFormSchema = z.object({
	name: z.string().min(1, "Name is required"),
	email: z.string().email("Invalid email address").optional().nullable(),
	phone: z.string().optional().nullable(),
	gender: z.enum(["male", "female", "other"]).optional().nullable(),
	age: z
		.number()
		.int("Age must be a whole number")
		.min(1, "Age must be at least 1")
		.optional()
		.nullable(),
	birth_date: z.string().optional().nullable(),
	customer_labels_attributes: z
		.array(
			z.object({
				id: z.number().optional(),
				custom_label_id: z.number(),
				value: z.string().optional().nullable(),
				_destroy: z.boolean().optional(),
				_key: z.string().optional(),
			}),
		)
		.optional(),
});

export type CustomerFormValues = z.input<typeof customerFormSchema>;
export type CustomerFormOutput = z.output<typeof customerFormSchema>;

export const customerSearchSchema = z.object({
	page: z.coerce
		.number()
		.default(customerSearchDefaults.page)
		.catch(customerSearchDefaults.page),
	per_page: z.coerce
		.number()
		.default(customerSearchDefaults.per_page)
		.catch(customerSearchDefaults.per_page),
	q: z.string().optional(),
	lifecycle_state: z
		.enum(["active", "archived", "all"])
		.default(customerSearchDefaults.lifecycle_state)
		.catch(customerSearchDefaults.lifecycle_state),
	gender: z.enum(["male", "female", "other", "all"]).optional(),
	age: z.enum(["below_18", "20s", "30s", "40s", "above_50", "all"]).optional(),
	birth_month: z.string().optional(),
	sort_by: z
		.string()
		.default(customerSearchDefaults.sort_by)
		.catch(customerSearchDefaults.sort_by),
	sort_order: z
		.enum(["asc", "desc"])
		.default(customerSearchDefaults.sort_order)
		.catch(customerSearchDefaults.sort_order),
});

export type CustomerSearch = z.infer<typeof customerSearchSchema>;

export const customerImportEntrySchema = z.object({
	index: z.number(),
	id: z.string().optional(),
	current_name: z.string().optional(),
	data: z.record(z.string(), z.string().nullable()),
	diff: z
		.record(
			z.string(),
			z.object({ old: z.any().nullable(), new: z.any().nullable() }),
		)
		.optional(),
});

export type CustomerImportEntry = z.infer<typeof customerImportEntrySchema>;

export const customerImportValidationSchema = z.object({
	new: z.array(customerImportEntrySchema),
	modify: z.array(customerImportEntrySchema),
	no_change: z.array(customerImportEntrySchema),
});

export type CustomerImportValidation = z.infer<
	typeof customerImportValidationSchema
>;

export const customerImportActionSchema = z.object({
	action_type: z.enum(["save_all", "save_selected", "create_only"]),
	new_entries: z.array(customerImportEntrySchema),
	modify_entries: z.array(customerImportEntrySchema),
	selected_ids: z.array(z.string()).optional(),
	include_new: z.boolean().optional(),
});

export type CustomerImportAction = z.infer<typeof customerImportActionSchema>;

export const customerImportResponseSchema = z.object({
	success: z.boolean(),
	created_count: z.number(),
	updated_count: z.number(),
});

export type CustomerImportResponse = z.infer<
	typeof customerImportResponseSchema
>;
