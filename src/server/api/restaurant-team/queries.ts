import { queryOptions } from "@tanstack/react-query";
import { getRestaurantTeamFn } from "./functions";
import type { RestaurantMemberSearch } from "./schema";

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
