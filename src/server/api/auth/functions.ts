import { createServerFn } from "@tanstack/react-start";
import {
	deleteCookie,
	getCookie,
	setCookie,
} from "@tanstack/react-start/server";
import { apiRequest } from "@/server/lib/api-client";
import { env } from "@/server/lib/env";
import {
	getApiBaseUrl,
	getJsonHeaders,
	getLogoutHeaders,
} from "@/server/lib/server-request";
import { loginSchema, registerSchema } from "./schema";

export type AuthUser = {
	id: string;
	email: string;
	name: string;
	role: string;
	image_url?: string | null;
};

export type AuthData = AuthUser & { refresh_token?: string };

function handleAuthResponse(response: Response, data: AuthData) {
	const token = response.headers.get("Authorization");
	const refreshToken = data?.refresh_token;

	if (token) {
		setCookie("AUTH_TOKEN", token, {
			path: "/",
			httpOnly: true,
			sameSite: "lax",
			secure: env.NODE_ENV === "production",
			maxAge: 60 * 30, // 30 minutes (match backend)
		});
	}

	if (refreshToken) {
		setCookie("REFRESH_TOKEN", refreshToken, {
			path: "/",
			httpOnly: true,
			sameSite: "lax",
			secure: env.NODE_ENV === "production",
			maxAge: 60 * 60 * 24 * 30, // 30 days
		});
	}

	return token;
}

export const loginFn = createServerFn({ method: "POST" })
	.inputValidator(loginSchema)
	.handler(async ({ data: payload }) => {
		const result = await apiRequest.post<AuthData>(
			`${getApiBaseUrl()}/api/v2/auth/login`,
			{
				json: { user: payload },
				headers: getJsonHeaders(),
			},
		);

		handleAuthResponse(result.response, result.data);

		return { success: true, data: result.data };
	});

export const registerFn = createServerFn({ method: "POST" })
	.inputValidator(registerSchema)
	.handler(async ({ data: payload }) => {
		const result = await apiRequest.post<AuthData>(
			`${getApiBaseUrl()}/api/v2/auth/register`,
			{
				json: { user: payload },
				headers: getJsonHeaders(),
			},
		);

		handleAuthResponse(result.response, result.data);

		return { success: true, data: result.data };
	});

export const refreshAuthTokenFn = createServerFn({ method: "POST" }).handler(
	async () => {
		const refreshToken = getCookie("REFRESH_TOKEN");
		if (!refreshToken) {
			throw new Error("No refresh token available");
		}

		try {
			const result = await apiRequest.post<AuthData>(
				`${getApiBaseUrl()}/api/v2/auth/refresh`,
				{
					json: { refresh_token: refreshToken },
					headers: getJsonHeaders(),
				},
			);

			const token = handleAuthResponse(result.response, result.data);

			return { success: true, token };
		} catch (error) {
			deleteCookie("AUTH_TOKEN", { path: "/" });
			deleteCookie("REFRESH_TOKEN", { path: "/" });
			throw error;
		}
	},
);

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
	try {
		await apiRequest.delete(`${getApiBaseUrl()}/api/v2/auth/logout`, {
			headers: getLogoutHeaders(),
		});
	} catch (_error) {
		// Ignore backend logout failures
	}

	deleteCookie("AUTH_TOKEN", { path: "/" });
	deleteCookie("REFRESH_TOKEN", { path: "/" });

	return { success: true };
});
