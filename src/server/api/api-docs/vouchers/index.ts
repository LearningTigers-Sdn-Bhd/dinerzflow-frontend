import { queryOptions } from "@tanstack/react-query";
import {
	getPublicVoucherEndpointDetailFn,
	getPublicVoucherEndpointsFn,
	getVoucherEndpointDetailFn,
	getVoucherEndpointsFn,
} from "./functions";

export const voucherEndpointKeys = {
	all: ["voucher-endpoints"] as const,
	lists: (restaurantId: string) =>
		[...voucherEndpointKeys.all, "list", restaurantId] as const,
	detail: (restaurantId: string, slug: string) =>
		[...voucherEndpointKeys.all, "detail", restaurantId, slug] as const,
	publicLists: (restaurantId: string) =>
		[...voucherEndpointKeys.all, "public-list", restaurantId] as const,
	publicDetail: (restaurantId: string, slug: string) =>
		[...voucherEndpointKeys.all, "public-detail", restaurantId, slug] as const,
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

export const publicVoucherEndpointListOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: voucherEndpointKeys.publicLists(restaurantId),
		queryFn: () => getPublicVoucherEndpointsFn({ data: { restaurantId } }),
	});

export const publicVoucherEndpointDetailOptions = (
	restaurantId: string,
	slug: string,
) =>
	queryOptions({
		queryKey: voucherEndpointKeys.publicDetail(restaurantId, slug),
		queryFn: () =>
			getPublicVoucherEndpointDetailFn({ data: { restaurantId, slug } }),
	});
