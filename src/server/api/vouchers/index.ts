import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import type { PaginationMeta } from "@/server/lib/types";
import {
	archiveVoucherFn,
	buildVoucherFormData,
	bulkArchiveVouchersFn,
	bulkForceDeleteVouchersFn,
	bulkRestoreVouchersFn,
	bulkTogglePublicVouchersFn,
	cancelPrepareVoucherFn,
	createVoucherFn,
	distributeAllVouchersToAllFn,
	distributeVoucherToAllFn,
	distributeVoucherToCustomersFn,
	forceDeleteVoucherFn,
	getVoucherFn,
	getVoucherOwnershipFn,
	getVouchersFn,
	prepareVoucherFn,
	redeemVoucherFn,
	restoreVoucherFn,
	updateVoucherFn,
	type VerifyVoucherResponse,
	verifyVoucherFn,
} from "./functions";
import type { Voucher, VoucherFormOutput, VoucherSearch } from "./schema";

export { getPreparedVoucherStatusFn } from "./functions";

export type VoucherInfo = NonNullable<VerifyVoucherResponse["data"]>;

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

const { queryClient } = getContext();

export async function createVoucher(
	restaurantId: string,
	values: VoucherFormOutput,
) {
	const formData = buildVoucherFormData(values);
	formData.append("restaurant_id", restaurantId);

	const result = await createVoucherFn({
		data: formData,
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	return result;
}

export async function updateVoucher(
	restaurantId: string,
	params: { id: string; values: VoucherFormOutput },
) {
	const formData = buildVoucherFormData(params.values);
	formData.append("restaurant_id", restaurantId);
	formData.append("id", params.id);

	const result = await updateVoucherFn({
		data: formData,
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.detail(restaurantId, params.id),
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	return result;
}

export async function archiveVoucher(restaurantId: string, id: string) {
	const result = await archiveVoucherFn({ data: { restaurantId, id } });
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.detail(restaurantId, id),
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	return result;
}

export async function restoreVoucher(restaurantId: string, id: string) {
	const result = await restoreVoucherFn({ data: { restaurantId, id } });
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.detail(restaurantId, id),
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	return result;
}

export async function forceDeleteVoucher(restaurantId: string, id: string) {
	const result = await forceDeleteVoucherFn({ data: { restaurantId, id } });
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.detail(restaurantId, id),
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	return result;
}

export async function bulkArchiveVouchers(restaurantId: string, ids: string[]) {
	if (ids.length === 0) return;
	const result = await bulkArchiveVouchersFn({ data: { restaurantId, ids } });
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: vouchersKeys.detail(restaurantId, id),
		});
	}
	return result;
}

export async function bulkRestoreVouchers(restaurantId: string, ids: string[]) {
	if (ids.length === 0) return;
	const result = await bulkRestoreVouchersFn({ data: { restaurantId, ids } });
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: vouchersKeys.detail(restaurantId, id),
		});
	}
	return result;
}

export async function bulkForceDeleteVouchers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	const result = await bulkForceDeleteVouchersFn({
		data: { restaurantId, ids },
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: vouchersKeys.detail(restaurantId, id),
		});
	}
	return result;
}

export async function bulkTogglePublicVouchers(
	restaurantId: string,
	ids: string[],
	isPublic: boolean,
) {
	if (ids.length === 0) return;
	const result = await bulkTogglePublicVouchersFn({
		data: { restaurantId, ids, isPublic },
	});
	queryClient.invalidateQueries({
		queryKey: vouchersKeys.lists(restaurantId),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: vouchersKeys.detail(restaurantId, id),
		});
	}
	return result;
}

export type { PaginationMeta, Voucher, VoucherFormOutput, VoucherSearch };
export {
	cancelPrepareVoucherFn,
	distributeAllVouchersToAllFn,
	distributeVoucherToAllFn,
	distributeVoucherToCustomersFn,
	getVoucherOwnershipFn,
	prepareVoucherFn,
	redeemVoucherFn,
	verifyVoucherFn,
};
