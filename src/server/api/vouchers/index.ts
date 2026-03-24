import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { createCollection } from "@tanstack/react-db";
import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import type { PaginationMeta } from "@/server/lib/types";
import {
	archiveVoucherFn,
	bulkArchiveVouchersFn,
	bulkForceDeleteVouchersFn,
	bulkRestoreVouchersFn,
	createVoucherFn,
	distributeAllVouchersToAllFn,
	distributeVoucherToAllFn,
	forceDeleteVoucherFn,
	getVoucherFn,
	getVouchersFn,
	redeemVoucherFn,
	restoreVoucherFn,
	updateVoucherFn,
	verifyVoucherFn,
} from "./functions";
import type { Voucher, VoucherFormOutput, VoucherSearch } from "./schema";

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

function createVouchersCollection(restaurantId: string) {
	const collection = createCollection(
		queryCollectionOptions<Voucher>({
			id: `vouchers-${restaurantId}`,
			queryKey: vouchersKeys.lists(restaurantId),
			queryClient,
			getKey: (item) => item.public_id,
			queryFn: async () => {
				const result = await getVouchersFn({
					data: {
						restaurantId,
						search: {
							page: 1,
							per_page: 1000,
							status: "all",
							active_status: "all",
							sort_by: "valid_from",
							sort_order: "desc",
						},
					},
				});
				return result.data ?? [];
			},

			onInsert: async ({ transaction }) => {
				const item = transaction.mutations[0]?.modified as VoucherFormOutput;
				const result = await createVoucherFn({
					data: { restaurantId, values: item },
				});
				collection.utils.writeBatch(() => {
					collection.utils.writeInsert(result.data);
				});
				return { refetch: false };
			},

			onUpdate: async ({ transaction }) => {
				await Promise.all(
					transaction.mutations.map((mutation) => {
						const id = mutation.key as string;
						const original = mutation.original as Voucher;
						const changes = mutation.changes as Partial<
							VoucherFormOutput & Voucher
						>;

						if (
							Object.hasOwn(changes, "deleted_at") &&
							(original.deleted_at ?? null) === null &&
							(changes.deleted_at ?? null) !== null
						) {
							return archiveVoucherFn({ data: { restaurantId, id } });
						}

						return updateVoucherFn({
							data: {
								restaurantId,
								id,
								values: changes as VoucherFormOutput,
							},
						});
					}),
				);
			},

			onDelete: async ({ transaction }) => {
				await Promise.all(
					transaction.mutations.map((mutation) => {
						const id = mutation.key as string;
						const item = mutation.original as Voucher;
						if (item?.deleted_at == null) {
							return archiveVoucherFn({ data: { restaurantId, id } });
						}
						return forceDeleteVoucherFn({ data: { restaurantId, id } });
					}),
				);
			},
		}),
	);
	return collection;
}

const collectionsCache = new Map<
	string,
	ReturnType<typeof createVouchersCollection>
>();

export function getVouchersCollection(restaurantId: string) {
	let collection = collectionsCache.get(restaurantId);
	if (!collection) {
		collection = createVouchersCollection(restaurantId);
		collectionsCache.set(restaurantId, collection);
	}
	return collection;
}

export function createVoucher(restaurantId: string, values: VoucherFormOutput) {
	const col = getVouchersCollection(restaurantId);
	return col.insert({
		id: -1,
		public_id: `temp-${crypto.randomUUID()}`,
		name: values.name,
		code: values.code,
		description: values.description ?? null,
		voucher_type: values.voucher_type,
		value: values.value != null ? String(values.value) : null,
		active_status: values.active_status,
		valid_from: values.valid_from ?? null,
		valid_until: values.valid_until ?? null,
		is_limited: values.is_limited,
		count_limit: values.count_limit ?? null,
		max_redemption: values.max_redemption,
		deleted_at: null,
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
	} as Voucher);
}

export function updateVoucher(
	restaurantId: string,
	params: { id: string; values: VoucherFormOutput },
) {
	return getVouchersCollection(restaurantId).update(params.id, (draft) => {
		Object.assign(draft, params.values);
	});
}

export function archiveVoucher(restaurantId: string, id: string) {
	return getVouchersCollection(restaurantId).update(id, (draft) => {
		draft.deleted_at = new Date().toISOString();
	});
}

export async function restoreVoucher(restaurantId: string, id: string) {
	const result = await restoreVoucherFn({ data: { restaurantId, id } });
	const col = getVouchersCollection(restaurantId);
	col.utils.writeBatch(() => {
		col.utils.writeUpdate({ public_id: id, deleted_at: null });
	});
	return result;
}

export function forceDeleteVoucher(restaurantId: string, id: string) {
	return getVouchersCollection(restaurantId).delete(id);
}

export async function bulkArchiveVouchers(restaurantId: string, ids: string[]) {
	if (ids.length === 0) return;
	await bulkArchiveVouchersFn({ data: { restaurantId, ids } });
	const col = getVouchersCollection(restaurantId);
	col.utils.writeBatch(() => {
		for (const id of ids) {
			col.utils.writeUpdate({
				public_id: id,
				deleted_at: new Date().toISOString(),
			});
		}
	});
}

export async function bulkRestoreVouchers(restaurantId: string, ids: string[]) {
	if (ids.length === 0) return;
	await bulkRestoreVouchersFn({ data: { restaurantId, ids } });
	const col = getVouchersCollection(restaurantId);
	col.utils.writeBatch(() => {
		for (const id of ids) {
			col.utils.writeUpdate({ public_id: id, deleted_at: null });
		}
	});
}

export async function bulkForceDeleteVouchers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	await bulkForceDeleteVouchersFn({ data: { restaurantId, ids } });
	const col = getVouchersCollection(restaurantId);
	col.utils.writeBatch(() => {
		for (const id of ids) {
			col.utils.writeDelete(id);
		}
	});
}

export type { PaginationMeta, Voucher, VoucherFormOutput, VoucherSearch };
export {
	distributeAllVouchersToAllFn,
	distributeVoucherToAllFn,
	redeemVoucherFn,
	verifyVoucherFn,
};
