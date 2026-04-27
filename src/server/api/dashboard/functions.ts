import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { DashboardOverview } from "./schema";

export const getDashboardOverviewFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<{ data: DashboardOverview }> => {
		const result = await apiRequest.get<DashboardOverview>(
			`${getApiBaseUrl()}/api/v2/dashboard/overview`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { data: result.data };
	},
);
