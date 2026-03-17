import { z } from "zod";

export const voucherAnalyticsSummarySchema = z.object({
	total_vouchers: z.number(),
	active_vouchers: z.number(),
	total_distributed: z.number(),
	total_redeemed: z.number(),
	redemption_rate: z.number(),
});

export type VoucherAnalyticsSummary = z.infer<
	typeof voucherAnalyticsSummarySchema
>;

export const topVoucherSchema = z.object({
	name: z.string(),
	code: z.string(),
	distributions: z.number(),
	redemptions: z.number(),
	rate: z.number(),
});

export type TopVoucher = z.infer<typeof topVoucherSchema>;

export const recentActivitySchema = z.object({
	customer_name: z.string(),
	voucher_name: z.string(),
	voucher_code: z.string(),
	action: z.string(),
	timestamp: z.string(),
});

export type RecentActivity = z.infer<typeof recentActivitySchema>;

export const redemptionTrendSchema = z.object({
	date: z.string(),
	count: z.number(),
});

export type RedemptionTrend = z.infer<typeof redemptionTrendSchema>;

export const voucherAnalyticsResponseSchema = z.object({
	summary: voucherAnalyticsSummarySchema,
	top_vouchers: z.array(topVoucherSchema),
	recent_activity: z.array(recentActivitySchema),
	redemption_trends: z.array(redemptionTrendSchema),
});

export type VoucherAnalyticsResponse = z.infer<
	typeof voucherAnalyticsResponseSchema
>;
