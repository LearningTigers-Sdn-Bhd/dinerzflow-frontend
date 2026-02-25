import { queryOptions } from "@tanstack/react-query";
import { getPremiseTeamFn } from "./functions";
import type { PremiseMemberSearch } from "./schema";

export const premiseTeamQueryOptions = (
	publicId: string,
	search: PremiseMemberSearch,
) =>
	queryOptions({
		queryKey: ["premise-team", publicId, search],
		queryFn: () => getPremiseTeamFn({ data: { publicId, search } }),
	});
