import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { createCollection } from "@tanstack/react-db";
import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import type { PaginationMeta } from "@/server/lib/types";
import {
	archiveCustomerFn,
	bulkArchiveCustomersFn,
	bulkForceDeleteCustomersFn,
	bulkRestoreCustomersFn,
	createCustomerFn,
	forceDeleteCustomerFn,
	getCustomerFn,
	getCustomersFn,
	getForCustomerFieldFn,
	restoreCustomerFn,
	updateCustomerFn,
} from "./functions";
import type {
	Customer,
	CustomerForField,
	CustomerFormOutput,
	CustomerSearch,
} from "./schema";

export const customersKeys = {
	all: ["customers"] as const,
	lists: (restaurantId: string) => ["customers", "list", restaurantId] as const,
	list: (restaurantId: string, search: CustomerSearch) =>
		["customers", "list", restaurantId, search] as const,
	forCustomerField: (restaurantId: string, q?: string) =>
		["customers", "for-customer-field", restaurantId, q ?? ""] as const,
	details: (restaurantId: string) =>
		["customers", "detail", restaurantId] as const,
	detail: (restaurantId: string, id: string) =>
		["customers", "detail", restaurantId, id] as const,
};

export const customersListQueryOptions = (
	restaurantId: string,
	search: CustomerSearch,
) =>
	queryOptions({
		queryKey: customersKeys.list(restaurantId, search),
		queryFn: () => getCustomersFn({ data: { restaurantId, search } }),
	});

export const customerQueryOptions = (restaurantId: string, id: string) =>
	queryOptions({
		queryKey: customersKeys.detail(restaurantId, id),
		queryFn: () => getCustomerFn({ data: { restaurantId, id } }),
	});

export const getForCustomerFieldQueryOptions = (
	restaurantId: string,
	q?: string,
) =>
	queryOptions({
		queryKey: customersKeys.forCustomerField(restaurantId, q),
		queryFn: () => getForCustomerFieldFn({ data: { restaurantId, q } }),
	});

const { queryClient } = getContext();

function createCustomersCollection(restaurantId: string) {
	const collection = createCollection(
		queryCollectionOptions<Customer>({
			id: `customers-${restaurantId}`,
			queryKey: customersKeys.lists(restaurantId),
			queryClient,
			getKey: (item) => item.public_id,
			queryFn: async () => {
				const result = await getCustomersFn({
					data: {
						restaurantId,
						search: {
							page: 1,
							per_page: 1000,
							status: "all",
							sort_by: "created_at",
							sort_order: "desc",
						},
					},
				});
				return result.data ?? [];
			},

			onInsert: async ({ transaction }) => {
				const item = transaction.mutations[0]?.modified as CustomerFormOutput;
				const result = await createCustomerFn({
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
						const original = mutation.original as Customer;
						const changes = mutation.changes as Partial<
							CustomerFormOutput & Customer
						>;

						if (
							Object.hasOwn(changes, "deleted_at") &&
							(original.deleted_at ?? null) === null &&
							(changes.deleted_at ?? null) !== null
						) {
							return archiveCustomerFn({ data: { restaurantId, id } });
						}

						return updateCustomerFn({
							data: {
								restaurantId,
								id,
								values: changes as CustomerFormOutput,
							},
						});
					}),
				);
			},

			onDelete: async ({ transaction }) => {
				await Promise.all(
					transaction.mutations.map((mutation) => {
						const id = mutation.key as string;
						const item = mutation.original as Customer;
						if (item?.deleted_at == null) {
							return archiveCustomerFn({ data: { restaurantId, id } });
						}
						return forceDeleteCustomerFn({ data: { restaurantId, id } });
					}),
				);
			},
		}),
	);
	return collection;
}

const collectionsCache = new Map<
	string,
	ReturnType<typeof createCustomersCollection>
>();

export function getCustomersCollection(restaurantId: string) {
	let collection = collectionsCache.get(restaurantId);
	if (!collection) {
		collection = createCustomersCollection(restaurantId);
		collectionsCache.set(restaurantId, collection);
	}
	return collection;
}

export function createCustomer(
	restaurantId: string,
	values: CustomerFormOutput,
) {
	const col = getCustomersCollection(restaurantId);
	return col.insert({
		id: -1,
		public_id: `temp-${crypto.randomUUID()}`,
		name: values.name,
		email: values.email ?? null,
		phone: values.phone ?? null,
		gender: values.gender ?? null,
		age: values.age ?? null,
		deleted_at: null,
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
		labels: [],
	} as Customer);
}

export function updateCustomer(
	restaurantId: string,
	params: { id: string; values: CustomerFormOutput },
) {
	return getCustomersCollection(restaurantId).update(params.id, (draft) => {
		Object.assign(draft, params.values);
	});
}

export function archiveCustomer(restaurantId: string, id: string) {
	return getCustomersCollection(restaurantId).update(id, (draft) => {
		draft.deleted_at = new Date().toISOString();
	});
}

export async function restoreCustomer(restaurantId: string, id: string) {
	const result = await restoreCustomerFn({ data: { restaurantId, id } });
	const col = getCustomersCollection(restaurantId);
	col.utils.writeBatch(() => {
		col.utils.writeUpdate({ public_id: id, deleted_at: null });
	});
	return result;
}

export function forceDeleteCustomer(restaurantId: string, id: string) {
	return getCustomersCollection(restaurantId).delete(id);
}

export async function bulkArchiveCustomers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	await bulkArchiveCustomersFn({ data: { restaurantId, ids } });
	const col = getCustomersCollection(restaurantId);
	col.utils.writeBatch(() => {
		for (const id of ids) {
			col.utils.writeUpdate({
				public_id: id,
				deleted_at: new Date().toISOString(),
			});
		}
	});
}

export async function bulkRestoreCustomers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	await bulkRestoreCustomersFn({ data: { restaurantId, ids } });
	const col = getCustomersCollection(restaurantId);
	col.utils.writeBatch(() => {
		for (const id of ids) {
			col.utils.writeUpdate({ public_id: id, deleted_at: null });
		}
	});
}

export async function bulkForceDeleteCustomers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	await bulkForceDeleteCustomersFn({ data: { restaurantId, ids } });
	const col = getCustomersCollection(restaurantId);
	col.utils.writeBatch(() => {
		for (const id of ids) {
			col.utils.writeDelete(id);
		}
	});
}

export type {
	Customer,
	CustomerForField,
	CustomerFormOutput,
	CustomerSearch,
	PaginationMeta,
};
