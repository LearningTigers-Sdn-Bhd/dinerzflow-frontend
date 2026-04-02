import { queryOptions } from "@tanstack/react-query";
import { getDashboardOverviewFn } from "./functions";

export const dashboardKeys = {
	all: ["dashboard"] as const,
	overview: () => [...dashboardKeys.all, "overview"] as const,
};

export const dashboardOverviewQueryOptions = () =>
	queryOptions({
		queryKey: dashboardKeys.overview(),
		queryFn: async () => {
			const result = await getDashboardOverviewFn();
			return result.data;
		},
		staleTime: 60_000,
	});

export type {
	DashboardMetrics,
	DashboardOverview,
	RecentRestaurant,
} from "./schema";
