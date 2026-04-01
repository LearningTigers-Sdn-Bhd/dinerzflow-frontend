import { queryOptions } from "@tanstack/react-query";
import { getInboundEndpointDetailFn, getInboundEndpointsFn } from "./functions";

export const inboundEndpointKeys = {
	all: ["inbound-endpoints"] as const,
	lists: (restaurantId: string) =>
		[...inboundEndpointKeys.all, "list", restaurantId] as const,
	detail: (restaurantId: string, slug: string) =>
		[...inboundEndpointKeys.all, "detail", restaurantId, slug] as const,
};

export const inboundEndpointListOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: inboundEndpointKeys.lists(restaurantId),
		queryFn: () => getInboundEndpointsFn({ data: { restaurantId } }),
	});

export const inboundEndpointDetailOptions = (
	restaurantId: string,
	slug: string,
) =>
	queryOptions({
		queryKey: inboundEndpointKeys.detail(restaurantId, slug),
		queryFn: () => getInboundEndpointDetailFn({ data: { restaurantId, slug } }),
	});
