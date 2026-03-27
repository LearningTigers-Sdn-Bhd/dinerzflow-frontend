import { z } from "zod";

export const voucherSearchDefaults = {
	page: 1,
	per_page: 10,
	status: "active",
	active_status: "all",
	sort_by: "valid_from",
	sort_order: "desc",
} as const;

export const voucherSchema = z.object({
	id: z.number(),
	public_id: z.string(),
	name: z.string(),
	code: z.string(),
	description: z.string().nullable(),
	voucher_type: z.enum(["percentage", "fixed", "free_items"]),
	value: z.string().nullable(),
	active_status: z.boolean(),
	valid_from: z.string().nullable(),
	valid_until: z.string().nullable(),
	is_limited: z.boolean(),
	count_limit: z.number().nullable(),
	/** How many customer_vouchers rows currently exist for this voucher. */
	distributed_count: z.number(),
	/** Remaining slots before count_limit is reached. Null when unlimited. */
	available_count: z.number().nullable(),
	max_redemption: z.number(),
	is_public: z.boolean(),
	deleted_at: z.string().nullable(),
	created_at: z.string(),
	updated_at: z.string(),
	image_url: z.string().optional().nullable(),
});

export type Voucher = z.infer<typeof voucherSchema>;

export const voucherFormSchema = z
	.object({
		name: z.string().min(1, "Name is required"),
		code: z.string().min(1, "Code is required"),
		description: z.string().optional().nullable(),
		voucher_type: z.enum(["percentage", "fixed", "free_items"]),
		value: z.number().min(0, "Value must be positive").optional().nullable(),
		active_status: z.boolean().default(true),
		valid_from: z.string().optional().nullable(),
		valid_until: z.string().optional().nullable(),
		is_limited: z.boolean().default(false),
		count_limit: z
			.number()
			.min(1, "Limit must be at least 1")
			.optional()
			.nullable(),
		max_redemption: z
			.number()
			.min(1, "Redemption must be at least 1")
			.default(1),
		is_public: z.boolean().default(false),
		image_token: z.string().optional().nullable(),
	})
	.transform((data) => ({
		...data,
		// Set value to null if free_items
		value: data.voucher_type === "free_items" ? null : data.value,
		// Set count_limit to null if not limited
		count_limit: data.is_limited ? data.count_limit : null,
		// Convert local datetime strings to ISO if present, else null
		valid_from:
			data.valid_from && data.valid_from !== ""
				? new Date(data.valid_from).toISOString()
				: null,
		valid_until:
			data.valid_until && data.valid_until !== ""
				? new Date(data.valid_until).toISOString()
				: null,
	}));

export type VoucherFormValues = z.input<typeof voucherFormSchema>;
export type VoucherFormOutput = z.output<typeof voucherFormSchema>;

export const voucherSearchSchema = z.object({
	page: z.coerce
		.number()
		.default(voucherSearchDefaults.page)
		.catch(voucherSearchDefaults.page),
	per_page: z.coerce
		.number()
		.default(voucherSearchDefaults.per_page)
		.catch(voucherSearchDefaults.per_page),
	q: z.string().optional(),
	status: z
		.enum(["active", "archived", "all"])
		.default(voucherSearchDefaults.status)
		.catch(voucherSearchDefaults.status),
	active_status: z
		.enum(["active", "inactive", "all"])
		.default(voucherSearchDefaults.active_status)
		.catch(voucherSearchDefaults.active_status),
	sort_by: z
		.string()
		.default(voucherSearchDefaults.sort_by)
		.catch(voucherSearchDefaults.sort_by),
	sort_order: z
		.enum(["asc", "desc"])
		.default(voucherSearchDefaults.sort_order)
		.catch(voucherSearchDefaults.sort_order),
});

export type VoucherSearch = z.infer<typeof voucherSearchSchema>;
