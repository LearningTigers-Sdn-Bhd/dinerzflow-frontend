import { queryOptions } from "@tanstack/react-query";
import { getPosConfigFn } from "./functions";

export const posConfigQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: ["restaurants", restaurantId, "pos-integrations", "config"],
		queryFn: () => getPosConfigFn({ data: restaurantId }),
	});

export * from "./functions";
export * from "./schema";
