import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { InboundEndpoint, InboundEndpointDetail } from "./schema";

type InboundEndpointsResponse = {
	success: boolean;
	data: InboundEndpoint[];
};

type InboundEndpointDetailResponse = {
	success: boolean;
	data: InboundEndpointDetail;
};

export const getInboundEndpointsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(async ({ data }): Promise<InboundEndpoint[]> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/webhook_endpoints`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		const result = await response.json<InboundEndpointsResponse>();
		return result.data ?? [];
	});

export const getInboundEndpointDetailFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; slug: string }) => d)
	.handler(async ({ data }): Promise<InboundEndpointDetail> => {
		const response = await ky.get(
			`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/webhook_endpoints/${data.slug}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		const result = await response.json<InboundEndpointDetailResponse>();
		return result.data;
	});
