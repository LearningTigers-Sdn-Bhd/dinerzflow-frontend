import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { DashboardOverview } from "./schema";

type DashboardOverviewApiResponse = {
	success: boolean;
	data: DashboardOverview;
};

export const getDashboardOverviewFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<DashboardOverviewApiResponse> => {
		return ky
			.get(`${getApiBaseUrl()}/api/v1/dashboard/overview`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	},
);
