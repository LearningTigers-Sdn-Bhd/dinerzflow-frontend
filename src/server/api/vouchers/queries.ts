import { queryOptions } from "@tanstack/react-query";
import { getVoucherFn, getVouchersFn } from "./functions";
import type { VoucherSearch } from "./schema";

export const vouchersKeys = {
	all: ["vouchers"] as const,
	lists: (restaurantId: string) => ["vouchers", "list", restaurantId] as const,
	list: (restaurantId: string, search: VoucherSearch) =>
		["vouchers", "list", restaurantId, search] as const,
	details: (restaurantId: string) =>
		["vouchers", "detail", restaurantId] as const,
	detail: (restaurantId: string, id: string) =>
		["vouchers", "detail", restaurantId, id] as const,
};

export const vouchersListQueryOptions = (
	restaurantId: string,
	search: VoucherSearch,
) =>
	queryOptions({
		queryKey: vouchersKeys.list(restaurantId, search),
		queryFn: () => getVouchersFn({ data: { restaurantId, search } }),
	});

export const voucherQueryOptions = (restaurantId: string, id: string) =>
	queryOptions({
		queryKey: vouchersKeys.detail(restaurantId, id),
		queryFn: () => getVoucherFn({ data: { restaurantId, id } }),
	});
