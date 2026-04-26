import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import {
	getApiBaseUrl,
	getAuthJsonHeaders,
	getLogoutHeaders,
} from "@/server/lib/server-request";

export type UserSession = {
	id: number;
	ip_address: string;
	user_agent: string;
	last_active_at: string;
	expires_at: string;
	is_current: boolean;
};

export const getUserSessionsFn = createServerFn({ method: "GET" }).handler(
	async () => {
		const result = await apiRequest.get<UserSession[]>(
			`${getApiBaseUrl()}/api/v2/me/sessions`,
			{
				headers: getLogoutHeaders(), // Includes X-Refresh-Token to identify 'is_current'
			},
		);
		return { success: true, data: result.data };
	},
);

export const revokeUserSessionFn = createServerFn({ method: "POST" })
	.inputValidator((id: number) => id)
	.handler(async ({ data: id }) => {
		await apiRequest.delete(`${getApiBaseUrl()}/api/v2/me/sessions/${id}`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});
