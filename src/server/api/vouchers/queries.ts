import { queryOptions } from "@tanstack/react-query";
import { getVoucherFn, getVouchersFn } from "./functions";
import type { VoucherSearch } from "./schema";

export const vouchersListQueryOptions = (
	restaurantId: string,
	search: VoucherSearch,
) =>
	queryOptions({
		queryKey: ["vouchers", restaurantId, search],
		queryFn: () => getVouchersFn({ data: { restaurantId, search } }),
	});

export const voucherQueryOptions = (restaurantId: string, id: string) =>
	queryOptions({
		queryKey: ["vouchers", restaurantId, id],
		queryFn: () => getVoucherFn({ data: { restaurantId, id } }),
	});
