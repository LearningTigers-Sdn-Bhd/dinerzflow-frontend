import { queryOptions } from "@tanstack/react-query";
import { getRestaurantFn, getRestaurantsFn } from "./functions";
import type { RestaurantSearch } from "./schema";

export const restaurantsQueryOptions = (search: RestaurantSearch) =>
	queryOptions({
		queryKey: ["restaurants", search],
		queryFn: () => getRestaurantsFn({ data: search }),
	});

export const restaurantQueryOptions = (id: string) =>
	queryOptions({
		queryKey: ["restaurants", id],
		queryFn: () => getRestaurantFn({ data: id }),
	});
