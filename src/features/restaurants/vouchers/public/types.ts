import { z } from "zod";

export const voucherImageDataSchema = z.object({
	public_id: z.string(),
	code: z.string().optional(),
	restaurant_name: z.string(),
	voucher_name: z.string(),
	voucher_type: z.enum(["percentage", "fixed", "free_items"]),
	value: z.union([z.string(), z.number()]).nullish(),
	customer_name: z.string().optional(),
	valid_until: z.string().nullish(),
	image_url: z.string().nullish(),
	image_token: z.string().nullish(),
	voucher_updated_at: z.number().or(z.string()).optional(),
	updated_at: z.number().or(z.string()).optional(),
});

export type VoucherImageData = z.infer<typeof voucherImageDataSchema>;
