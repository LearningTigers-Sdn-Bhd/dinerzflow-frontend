import { z } from "zod";

export const VoucherBatchSchema = z.object({
	public_id: z.string(),
	event_message: z.string(),
	scope: z.enum(["all", "selective"]),
	created_at: z.string(),
	updated_at: z.string(),
	voucher_codes: z.array(z.string()),
	customer_count: z.number(),
});
export type VoucherBatch = z.infer<typeof VoucherBatchSchema>;

export const VoucherBatchDetailSchema = VoucherBatchSchema.extend({
	customers: z.array(
		z.object({
			public_id: z.string(),
			name: z.string(),
			phone: z.string(),
			email: z.string().nullable(),
			age: z.number().nullable(),
			gender: z.enum(["male", "female", "other"]).nullable(),
			custom_labels: z.array(
				z.object({
					id: z.number(),
					name: z.string(),
					value: z.string().nullable(),
				}),
			),
		}),
	),
	vouchers: z.array(
		z.object({
			public_id: z.string(),
			name: z.string(),
			code: z.string(),
		}),
	),
});
export type VoucherBatchDetail = z.infer<typeof VoucherBatchDetailSchema>;

export const voucherBatchSearchSchema = z.object({
	page: z.coerce.number().min(1).default(1),
	per_page: z.coerce.number().min(1).max(100).default(15),
	q: z.string().optional(),
	sort_by: z.string().optional(),
	sort_order: z.enum(["asc", "desc"]).optional(),
});
export type VoucherBatchSearch = z.infer<typeof voucherBatchSearchSchema>;

export const voucherBatchSearchDefaults: VoucherBatchSearch = {
	page: 1,
	per_page: 15,
};
