import { queryOptions } from "@tanstack/react-query";
import { getPremiseFn, getPremisesFn } from "./functions";
import type { PremiseSearch } from "./schema";

export const premisesQueryOptions = (search: PremiseSearch) =>
	queryOptions({
		queryKey: ["premises", search],
		queryFn: () => getPremisesFn({ data: search }),
	});

export const premiseQueryOptions = (id: string) =>
	queryOptions({
		queryKey: ["premises", id],
		queryFn: () => getPremiseFn({ data: id }),
	});
