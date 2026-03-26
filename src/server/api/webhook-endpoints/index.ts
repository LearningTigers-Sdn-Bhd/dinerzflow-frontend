import { queryOptions } from "@tanstack/react-query";
import { getWebhookEndpointDetailFn, getWebhookEndpointsFn } from "./functions";

export const webhookEndpointKeys = {
	all: ["webhook-endpoints"] as const,
	lists: (restaurantId: string) =>
		[...webhookEndpointKeys.all, "list", restaurantId] as const,
	detail: (restaurantId: string, slug: string) =>
		[...webhookEndpointKeys.all, "detail", restaurantId, slug] as const,
};

export const webhookEndpointListOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: webhookEndpointKeys.lists(restaurantId),
		queryFn: () => getWebhookEndpointsFn({ data: { restaurantId } }),
	});

export const webhookEndpointDetailOptions = (
	restaurantId: string,
	slug: string,
) =>
	queryOptions({
		queryKey: webhookEndpointKeys.detail(restaurantId, slug),
		queryFn: () => getWebhookEndpointDetailFn({ data: { restaurantId, slug } }),
	});
