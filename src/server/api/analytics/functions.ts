import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { VoucherAnalyticsResponse } from "./schema";

export const getVoucherAnalyticsFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { restaurantPublicId: string; period?: number; startDate?: string }) =>
			d,
	)
	.handler(async ({ data }): Promise<{ data: VoucherAnalyticsResponse }> => {
		const searchParams: Record<string, string> = {};
		if (data.period != null) searchParams.period = String(data.period);
		if (data.startDate) searchParams.start_date = data.startDate;

		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantPublicId}/vouchers/analytics`,
				{
					headers: getAuthJsonHeaders(),
					searchParams,
				},
			)
			.json();
	});
