import { queryOptions } from "@tanstack/react-query";
import { getVoucherEndpointDetailFn, getVoucherEndpointsFn } from "./functions";

export const voucherEndpointKeys = {
	all: ["voucher-endpoints"] as const,
	lists: (restaurantId: string) =>
		[...voucherEndpointKeys.all, "list", restaurantId] as const,
	detail: (restaurantId: string, slug: string) =>
		[...voucherEndpointKeys.all, "detail", restaurantId, slug] as const,
};

export const voucherEndpointListOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: voucherEndpointKeys.lists(restaurantId),
		queryFn: () => getVoucherEndpointsFn({ data: { restaurantId } }),
	});

export const voucherEndpointDetailOptions = (
	restaurantId: string,
	slug: string,
) =>
	queryOptions({
		queryKey: voucherEndpointKeys.detail(restaurantId, slug),
		queryFn: () => getVoucherEndpointDetailFn({ data: { restaurantId, slug } }),
	});
