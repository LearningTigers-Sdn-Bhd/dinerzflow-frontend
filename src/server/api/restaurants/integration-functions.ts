import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";

export interface CustomerVoucherResponse {
	public_id: string;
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
				public_id: data.customerPublicId,
			});

			return ky
				.get(
					`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/customer_vouchers?${searchParams}`,
					{
						headers: getAuthJsonHeaders(),
					},
				)
				.json();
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
