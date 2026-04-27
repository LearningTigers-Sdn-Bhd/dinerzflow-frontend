import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";

export interface CustomerVoucherResponse {
	id: string;
	code: string;
	distributed_at: string;

	voucher: {
		name: string;
		code: string;
		voucher_type: "percentage" | "fixed" | "free_items";
		value: string | number | null;
		description: string;
		valid_until: string | null;
	};
	available_redemptions: number;
}

export const getCustomerVouchersFn = createServerFn({ method: "GET" })
	.inputValidator(
		(data: { restaurantId: string; customerPublicId: string }) => data,
	)
	.handler(
		async ({
			data,
		}): Promise<{ success: boolean; vouchers: CustomerVoucherResponse[] }> => {
			const searchParams = new URLSearchParams({
				restaurant_id: data.restaurantId,
				customer_public_id: data.customerPublicId,
			});

			const result = await apiRequest.get<{
				customer: unknown;
				vouchers: CustomerVoucherResponse[];
			}>(`${getApiBaseUrl()}/api/v2/vouchers/customer-vouchers`, {
				headers: getAuthJsonHeaders(),
				searchParams,
			});

			return { success: true, vouchers: result.data.vouchers ?? [] };
		},
	);

export const customerVouchersQueryOptions = (
	restaurantId: string,
	customerPublicId: string,
) =>
	queryOptions({
		queryKey: [
			"customers",
			"vouchers",
			restaurantId,
			customerPublicId,
		] as const,
		queryFn: () =>
			getCustomerVouchersFn({ data: { restaurantId, customerPublicId } }),
	});
