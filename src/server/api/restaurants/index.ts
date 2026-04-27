import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import { permissionsQueryKey } from "@/server/api/permissions";
import type { ReservationConfigFormOutput } from "@/server/api/table-reservations/schema";
import type { PaginationMeta } from "@/server/lib/types";
import {
	archiveRestaurantFn,
	buildRestaurantFormData,
	bulkArchiveRestaurantsFn,
	bulkForceDeleteRestaurantsFn,
	bulkRestoreRestaurantsFn,
	createRestaurantFeatureFn,
	createRestaurantFn,
	disableRestaurantFeatureFn,
	forceDeleteRestaurantFn,
	getPublicRestaurantFn,
	getRestaurantFeatureFn,
	getRestaurantFeaturesFn,
	getRestaurantFn,
	getRestaurantsFn,
	restoreRestaurantFn,
	updateReservationConfigFn,
	updateRestaurantFeatureFn,
	updateRestaurantFn,
} from "./functions";
import type {
	Restaurant,
	RestaurantFeatureDetail,
	RestaurantFeatureName,
	RestaurantMutationOutput,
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

export const publicRestaurantQueryOptions = (id: string) =>
	queryOptions({
		queryKey: ["restaurants", "public-detail", id],
		queryFn: () => getPublicRestaurantFn({ data: id }),
		staleTime: 60_000,
	});

const { queryClient } = getContext();

export async function createRestaurant(values: RestaurantMutationOutput) {
	const formData = buildRestaurantFormData(values);
	const result = await createRestaurantFn({ data: formData });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	return result;
}

export async function updateRestaurant(params: {
	id: string;
	values: RestaurantMutationOutput;
}) {
	const formData = buildRestaurantFormData(params.values);
	formData.append("id", params.id);
	const result = await updateRestaurantFn({
		data: formData,
	});
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(params.id),
	});
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export async function getRestaurantFeature(params: {
	restaurantId: string;
	feature: RestaurantFeatureName;
}) {
	return getRestaurantFeatureFn({ data: params });
}

export async function getRestaurantFeatures(restaurantId: string) {
	return getRestaurantFeaturesFn({ data: restaurantId });
}

export async function createRestaurantFeature(params: {
	restaurantId: string;
	feature: RestaurantFeatureName;
	config?: Record<string, unknown>;
}) {
	const result = await createRestaurantFeatureFn({ data: params });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(params.restaurantId),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export async function updateRestaurantFeature(params: {
	restaurantId: string;
	feature: RestaurantFeatureName;
	config: Record<string, unknown>;
}) {
	const result = await updateRestaurantFeatureFn({ data: params });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(params.restaurantId),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export async function disableRestaurantFeature(params: {
	restaurantId: string;
	feature: RestaurantFeatureName;
	wipe?: boolean;
}) {
	const result = await disableRestaurantFeatureFn({ data: params });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(params.restaurantId),
	});
	queryClient.invalidateQueries({
		queryKey: permissionsQueryKey,
	});
	return result;
}

export async function archiveRestaurant(id: string) {
	const result = await archiveRestaurantFn({ data: id });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(id),
	});
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	return result;
}

export async function restoreRestaurant(id: string) {
	const result = await restoreRestaurantFn({ data: id });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(id),
	});
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	return result;
}

export async function forceDeleteRestaurant(id: string) {
	const result = await forceDeleteRestaurantFn({ data: id });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.detail(id),
	});
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	return result;
}

export async function bulkArchiveRestaurants(ids: string[]) {
	if (ids.length === 0) return;
	const result = await bulkArchiveRestaurantsFn({ data: ids });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: restaurantsKeys.detail(id),
		});
	}
	return result;
}

export async function bulkRestoreRestaurants(ids: string[]) {
	if (ids.length === 0) return;
	const result = await bulkRestoreRestaurantsFn({ data: ids });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: restaurantsKeys.detail(id),
		});
	}
	return result;
}

export async function bulkForceDeleteRestaurants(ids: string[]) {
	if (ids.length === 0) return;
	const result = await bulkForceDeleteRestaurantsFn({ data: ids });
	queryClient.invalidateQueries({
		queryKey: restaurantsKeys.lists(),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: restaurantsKeys.detail(id),
		});
	}
	return result;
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
			queryClient.invalidateQueries({
				queryKey: permissionsQueryKey,
			});
		},
	});
}

export type {
	PaginationMeta,
	Restaurant,
	RestaurantFeatureDetail,
	RestaurantMutationOutput,
	RestaurantSearch,
};
