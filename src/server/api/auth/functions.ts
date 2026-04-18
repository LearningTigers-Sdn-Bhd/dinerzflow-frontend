import { createServerFn } from "@tanstack/react-start";
import {
	deleteCookie,
	getCookie,
	setCookie,
} from "@tanstack/react-start/server";
import { env } from "@/server/lib/env";
import ky from "@/server/lib/ky";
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

export type AuthResponse = {
	success: boolean;
	message: string;
	data: AuthUser & { refresh_token?: string };
};

function handleAuthResponse(response: Response, json: AuthResponse) {
	const token = response.headers.get("Authorization");
	const refreshToken = json.data?.refresh_token;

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
		const response = await ky.post(`${getApiBaseUrl()}/api/v1/auth/login`, {
			json: { user: payload },
			headers: getJsonHeaders(),
		});

		const json = await response.json<AuthResponse>();
		handleAuthResponse(response, json);

		return json;
	});

export const registerFn = createServerFn({ method: "POST" })
	.inputValidator(registerSchema)
	.handler(async ({ data: payload }) => {
		const response = await ky.post(`${getApiBaseUrl()}/api/v1/auth/register`, {
			json: { user: payload },
			headers: getJsonHeaders(),
		});

		const json = await response.json<AuthResponse>();
		handleAuthResponse(response, json);

		return json;
	});

export const refreshAuthTokenFn = createServerFn({ method: "POST" }).handler(
	async () => {
		const refreshToken = getCookie("REFRESH_TOKEN");
		if (!refreshToken) {
			throw new Error("No refresh token available");
		}

		try {
			const response = await ky.post(`${getApiBaseUrl()}/api/v1/auth/refresh`, {
				json: { refresh_token: refreshToken },
				headers: getJsonHeaders(),
			});

			const json = await response.json<AuthResponse>();
			const token = handleAuthResponse(response, json);

			return { success: true, token };
		} catch (error) {
			deleteCookie("AUTH_TOKEN");
			deleteCookie("REFRESH_TOKEN");
			throw error;
		}
	},
);

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
	try {
		await ky.delete(`${getApiBaseUrl()}/api/v1/auth/logout`, {
			headers: getLogoutHeaders(),
		});
	} catch (_error) {
		// Ignore backend logout failures
	}

	deleteCookie("AUTH_TOKEN");
	deleteCookie("REFRESH_TOKEN");

	return { success: true };
});
