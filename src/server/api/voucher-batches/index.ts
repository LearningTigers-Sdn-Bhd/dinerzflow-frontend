import { queryOptions } from "@tanstack/react-query";
import { getVoucherBatchDetailFn, getVoucherBatchesFn } from "./functions";
import type { VoucherBatchSearch } from "./schema";

export const voucherBatchKeys = {
	all: ["voucher-batches"] as const,
	lists: (restaurantPublicId: string) =>
		[...voucherBatchKeys.all, "list", restaurantPublicId] as const,
	list: (restaurantPublicId: string, search: VoucherBatchSearch) =>
		[...voucherBatchKeys.lists(restaurantPublicId), search] as const,
	details: (restaurantPublicId: string) =>
		[...voucherBatchKeys.all, "detail", restaurantPublicId] as const,
	detail: (restaurantPublicId: string, publicId: string) =>
		[...voucherBatchKeys.details(restaurantPublicId), publicId] as const,
};

export const voucherBatchListQueryOptions = (
	restaurantPublicId: string,
	search: VoucherBatchSearch,
) =>
	queryOptions({
		queryKey: voucherBatchKeys.list(restaurantPublicId, search),
		queryFn: () =>
			getVoucherBatchesFn({ data: { restaurantPublicId, search } }),
	});

export const voucherBatchDetailQueryOptions = (
	restaurantPublicId: string,
	publicId: string,
) =>
	queryOptions({
		queryKey: voucherBatchKeys.detail(restaurantPublicId, publicId),
		queryFn: () =>
			getVoucherBatchDetailFn({ data: { restaurantPublicId, publicId } }),
	});
