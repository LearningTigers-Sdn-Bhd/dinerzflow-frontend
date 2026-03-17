import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { createCollection } from "@tanstack/react-db";
import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import type { ReservationConfigFormOutput } from "@/server/api/table-reservations/schema";
import type { PaginationMeta } from "@/server/lib/types";
import {
	archiveRestaurantFn,
	bulkArchiveRestaurantsFn,
	bulkForceDeleteRestaurantsFn,
	bulkRestoreRestaurantsFn,
	createRestaurantFn,
	forceDeleteRestaurantFn,
	getRestaurantFn,
	getRestaurantsFn,
	restoreRestaurantFn,
	updateReservationConfigFn,
	updateRestaurantFn,
} from "./functions";
import type {
	Restaurant,
	RestaurantFormOutput,
	RestaurantSearch,
} from "./schema";

export const restaurantsKeys = {
	all: ["restaurants"] as const,
	lists: () => ["restaurants", "list"] as const,
	list: (search: RestaurantSearch) => ["restaurants", "list", search] as const,
	details: () => ["restaurants", "detail"] as const,
	detail: (id: string) => ["restaurants", "detail", id] as const,
};

export const restaurantsQueryOptions = (search: RestaurantSearch) =>
	queryOptions({
		queryKey: restaurantsKeys.list(search),
		queryFn: () => getRestaurantsFn({ data: search }),
		staleTime: 60_000,
	});

export const restaurantQueryOptions = (id: string) =>
	queryOptions({
		queryKey: restaurantsKeys.detail(id),
		queryFn: () => getRestaurantFn({ data: id }),
		staleTime: 60_000,
	});

const { queryClient } = getContext();

export const restaurantsCollection = createCollection(
	queryCollectionOptions<Restaurant>({
		id: "restaurants",
		queryKey: restaurantsKeys.lists(),
		queryClient,
		getKey: (item) => item.public_id,
		queryFn: async () => {
			const result = await getRestaurantsFn({
				data: {
					page: 1,
					per_page: 1000,
					status: "all",
					active_status: "all",
					sort_by: "created_at",
					sort_order: "desc",
				},
			});
			return result.data ?? [];
		},

		onInsert: async ({ transaction }) => {
			const item = transaction.mutations[0]?.modified as RestaurantFormOutput;
			const result = await createRestaurantFn({ data: item });
			restaurantsCollection.utils.writeBatch(() => {
				restaurantsCollection.utils.writeInsert(result.data);
			});
			return { refetch: false };
		},

		onUpdate: async ({ transaction }) => {
			await Promise.all(
				transaction.mutations.map(async (mutation) => {
					const id = mutation.key as string;
					const original = mutation.original as Restaurant;
					const changes = mutation.changes as Partial<
						RestaurantFormOutput & Restaurant
					>;

					if (
						Object.hasOwn(changes, "deleted_at") &&
						(original.deleted_at ?? null) === null &&
						(changes.deleted_at ?? null) !== null
					) {
						await archiveRestaurantFn({ data: id });
					} else {
						await updateRestaurantFn({
							data: { id, values: changes as RestaurantFormOutput },
						});
					}

					queryClient.invalidateQueries({
						queryKey: restaurantsKeys.detail(id),
					});
				}),
			);
		},

		onDelete: async ({ transaction }) => {
			await Promise.all(
				transaction.mutations.map(async (mutation) => {
					const id = mutation.key as string;
					const item = mutation.original as Restaurant;
					if (item?.deleted_at == null) {
						await archiveRestaurantFn({ data: id });
					} else {
						await forceDeleteRestaurantFn({ data: id });
					}

					queryClient.invalidateQueries({
						queryKey: restaurantsKeys.detail(id),
					});
				}),
			);
		},
	}),
);

// Returns a transaction — await .isPersisted.promise for server confirmation
export function createRestaurant(values: RestaurantFormOutput) {
	return restaurantsCollection.insert({
		// Temporary placeholder — replaced by server response via writeInsert in onInsert
		id: -1,
		public_id: `temp-${crypto.randomUUID()}`,
		slug: values.slug,
		name: values.name,
		description: values.description ?? null,
		active_status: values.active_status,
		payment_status: false,
		webhook_url: values.webhook_url ?? null,
		deleted_at: null,
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
	} as Restaurant);
}

export function updateRestaurant(params: {
	id: string;
	values: RestaurantFormOutput;
}) {
	return restaurantsCollection.update(params.id, (draft) => {
		Object.assign(draft, params.values);
	});
}

export function archiveRestaurant(id: string) {
	return restaurantsCollection.update(id, (draft) => {
		draft.deleted_at = new Date().toISOString();
	});
}

// restore has no onUpdate handler — call server directly then write to synced store
export async function restoreRestaurant(id: string) {
	await restoreRestaurantFn({ data: id });
	restaurantsCollection.utils.writeBatch(() => {
		restaurantsCollection.utils.writeUpdate({
			public_id: id,
			deleted_at: null,
		});
	});
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(id),
	});
}

export function forceDeleteRestaurant(id: string) {
	return restaurantsCollection.delete(id);
}

export async function bulkArchiveRestaurants(ids: string[]) {
	if (ids.length === 0) return;
	await bulkArchiveRestaurantsFn({ data: ids });
	restaurantsCollection.utils.writeBatch(() => {
		for (const id of ids) {
			restaurantsCollection.utils.writeUpdate({
				public_id: id,
				deleted_at: new Date().toISOString(),
			});
		}
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: restaurantsKeys.detail(id),
		});
	}
}

export async function bulkRestoreRestaurants(ids: string[]) {
	if (ids.length === 0) return;
	await bulkRestoreRestaurantsFn({ data: ids });
	restaurantsCollection.utils.writeBatch(() => {
		for (const id of ids) {
			restaurantsCollection.utils.writeUpdate({
				public_id: id,
				deleted_at: null,
			});
		}
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: restaurantsKeys.detail(id),
		});
	}
}

export async function bulkForceDeleteRestaurants(ids: string[]) {
	if (ids.length === 0) return;
	await bulkForceDeleteRestaurantsFn({ data: ids });
	restaurantsCollection.utils.writeBatch(() => {
		for (const id of ids) {
			restaurantsCollection.utils.writeDelete(id);
		}
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: restaurantsKeys.detail(id),
		});
	}
}

/**
 * Mutation hook to update the table_reservation feature config for a restaurant.
 * On success it invalidates the restaurant detail query so the UI re-reads the
 * updated config from the cache.
 */
export function useUpdateReservationConfigMutation(restaurantPublicId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: { config: ReservationConfigFormOutput }) =>
			updateReservationConfigFn({
				data: {
					restaurantId: restaurantPublicId,
					config: data.config,
				},
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: restaurantsKeys.detail(restaurantPublicId),
			});
		},
	});
}

export type {
	Restaurant,
	RestaurantFormOutput,
	RestaurantSearch,
	PaginationMeta,
};
