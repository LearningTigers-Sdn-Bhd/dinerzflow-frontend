import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { VoucherEndpoint } from "./schema";

type VoucherEndpointsResponse = {
	success: boolean;
	data: VoucherEndpoint[];
};

type VoucherEndpointDetailResponse = {
	success: boolean;
	data: VoucherEndpoint;
};

export const getVoucherEndpointsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(async ({ data }): Promise<VoucherEndpoint[]> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/endpoints`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		const result = await response.json<VoucherEndpointsResponse>();
		return result.data ?? [];
	});

export const getVoucherEndpointDetailFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; slug: string }) => d)
	.handler(async ({ data }): Promise<VoucherEndpoint> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/endpoints/${data.slug}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		const result = await response.json<VoucherEndpointDetailResponse>();
		return result.data;
	});

export const getPublicVoucherEndpointsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(async ({ data }): Promise<VoucherEndpoint[]> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/apidocs/restaurants/${data.restaurantId}/voucher_endpoints`,
		);
		const result = await response.json<VoucherEndpointsResponse>();
		return result.data ?? [];
	});

export const getPublicVoucherEndpointDetailFn = createServerFn({
	method: "GET",
})
	.inputValidator((d: { restaurantId: string; slug: string }) => d)
	.handler(async ({ data }): Promise<VoucherEndpoint> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/apidocs/restaurants/${data.restaurantId}/voucher_endpoints/${data.slug}`,
		);
		const result = await response.json<VoucherEndpointDetailResponse>();
		return result.data;
	});
