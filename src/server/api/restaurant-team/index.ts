import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { createCollection } from "@tanstack/react-db";
import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import type { PaginationMeta } from "@/server/lib/types";
import {
	addRestaurantMemberFn,
	createMemberFn,
	getRestaurantTeamFn,
	removeRestaurantMemberFn,
	updateRestaurantMemberFn,
} from "./functions";
import type { RestaurantMember, RestaurantMemberSearch } from "./schema";

export const restaurantTeamKeys = {
	all: ["restaurant-team"] as const,
	lists: (publicId: string) => ["restaurant-team", "list", publicId] as const,
	list: (publicId: string, search: RestaurantMemberSearch) =>
		["restaurant-team", "list", publicId, search] as const,
};

export const restaurantTeamQueryOptions = (
	publicId: string,
	search: RestaurantMemberSearch,
) =>
	queryOptions({
		queryKey: restaurantTeamKeys.list(publicId, search),
		queryFn: () => getRestaurantTeamFn({ data: { publicId, search } }),
	});

const { queryClient } = getContext();

function createTeamCollection(publicId: string) {
	const collection = createCollection(
		queryCollectionOptions<RestaurantMember>({
			id: `restaurant-team-${publicId}`,
			queryKey: restaurantTeamKeys.lists(publicId),
			queryClient,
			getKey: (item) => item.id,
			queryFn: async () => {
				const result = await getRestaurantTeamFn({
					data: {
						publicId,
						search: {
							page: 1,
							per_page: 1000,
							sort_by: "created_at",
							sort_order: "desc",
							role: "all",
						},
					},
				});
				return result.data ?? [];
			},

			onInsert: async ({ transaction }) => {
				// Inserts are written directly via addRestaurantMember / createRestaurantMember
				// which call the API themselves. No-op here to satisfy the collection contract.
				void transaction;
			},

			onUpdate: async ({ transaction }) => {
				const mutation = transaction.mutations[0];
				const id = mutation?.key as number;
				const changes = mutation?.changes as { role?: string };
				if (changes?.role) {
					await updateRestaurantMemberFn({ data: { id, role: changes.role } });
				}
			},

			onDelete: async ({ transaction }) => {
				const id = transaction.mutations[0]?.key as number;
				await removeRestaurantMemberFn({ data: id });
			},
		}),
	);
	return collection;
}

const collectionsCache = new Map<
	string,
	ReturnType<typeof createTeamCollection>
>();

export function getRestaurantTeamCollection(publicId: string) {
	let collection = collectionsCache.get(publicId);
	if (!collection) {
		collection = createTeamCollection(publicId);
		collectionsCache.set(publicId, collection);
	}
	return collection;
}

export type AddMemberValues = { email: string; role: string };
export type CreateMemberValues = {
	name: string;
	email: string;
	phone_number?: string;
	role: string;
	password?: string;
	password_confirmation?: string;
};

export async function addRestaurantMember(
	publicId: string,
	values: AddMemberValues,
) {
	const col = getRestaurantTeamCollection(publicId);
	const result = await addRestaurantMemberFn({
		data: { restaurantId: publicId, ...values },
	});
	col.utils.writeBatch(() => {
		col.utils.writeInsert(result.data);
	});
	return result;
}

export async function createRestaurantMember(
	publicId: string,
	values: CreateMemberValues,
) {
	const col = getRestaurantTeamCollection(publicId);
	const result = await createMemberFn({
		data: {
			restaurantId: publicId,
			role: values.role,
			user: {
				name: values.name,
				email: values.email,
				phone_number: values.phone_number,
				password: values.password,
				password_confirmation: values.password_confirmation,
			},
		},
	});
	col.utils.writeBatch(() => {
		col.utils.writeInsert(result.data);
	});
	return result;
}

export function updateRestaurantMember(
	publicId: string,
	params: { id: number; role: string },
) {
	return getRestaurantTeamCollection(publicId).update(params.id, (draft) => {
		draft.role = params.role as RestaurantMember["role"];
	});
}

export function removeRestaurantMember(publicId: string, id: number) {
	return getRestaurantTeamCollection(publicId).delete(id);
}

export type { RestaurantMember, RestaurantMemberSearch, PaginationMeta };
