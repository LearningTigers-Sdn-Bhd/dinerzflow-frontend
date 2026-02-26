import { queryOptions } from "@tanstack/react-query";
import { getRestaurantTeamFn } from "./functions";
import type { RestaurantMemberSearch } from "./schema";

export const restaurantTeamQueryOptions = (
	publicId: string,
	search: RestaurantMemberSearch,
) =>
	queryOptions({
		queryKey: ["restaurant-team", publicId, search],
		queryFn: () => getRestaurantTeamFn({ data: { publicId, search } }),
	});
