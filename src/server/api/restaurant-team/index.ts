import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import { permissionsQueryKey } from "@/server/api/permissions";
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
	const result = await addRestaurantMemberFn({
		data: { restaurantId: publicId, ...values },
	});
	queryClient.invalidateQueries({
		queryKey: restaurantTeamKeys.lists(publicId),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export async function createRestaurantMember(
	publicId: string,
	values: CreateMemberValues,
) {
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
	queryClient.invalidateQueries({
		queryKey: restaurantTeamKeys.lists(publicId),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export async function updateRestaurantMember(
	publicId: string,
	params: { id: number; role: string },
) {
	const result = await updateRestaurantMemberFn({
		data: { id: params.id, role: params.role },
	});
	queryClient.invalidateQueries({
		queryKey: restaurantTeamKeys.lists(publicId),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export async function removeRestaurantMember(publicId: string, id: number) {
	const result = await removeRestaurantMemberFn({ data: id });
	queryClient.invalidateQueries({
		queryKey: restaurantTeamKeys.lists(publicId),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export type { PaginationMeta, RestaurantMember, RestaurantMemberSearch };
