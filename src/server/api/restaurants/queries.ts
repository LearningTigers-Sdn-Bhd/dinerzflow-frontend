import { queryOptions } from "@tanstack/react-query";
import { getRestaurantFn, getRestaurantsFn } from "./functions";
import type { RestaurantSearch } from "./schema";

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
	});

export const restaurantQueryOptions = (id: string) =>
	queryOptions({
		queryKey: restaurantsKeys.detail(id),
		queryFn: () => getRestaurantFn({ data: id }),
	});
