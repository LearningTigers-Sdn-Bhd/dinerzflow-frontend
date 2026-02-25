import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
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
		const response = await ky.get(`${getApiBaseUrl()}/api/v1/user_sessions`, {
			headers: getLogoutHeaders(), // Includes X-Refresh-Token to identify 'is_current'
		});
		return await response.json<{ success: boolean; data: UserSession[] }>();
	},
);

export const revokeUserSessionFn = createServerFn({ method: "POST" })
	.inputValidator((id: number) => id)
	.handler(async ({ data: id }) => {
		await ky.delete(`${getApiBaseUrl()}/api/v1/user_sessions/${id}`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});
