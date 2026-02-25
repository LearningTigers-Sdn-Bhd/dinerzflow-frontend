"use server";

import { getCookie } from "@tanstack/react-start/server";
import { env } from "./env";

export function getApiBaseUrl(): string {
	return env.PUBLIC_API_BASE_URL;
}

export function getJsonHeaders(): Record<string, string> {
	return {
		Accept: "application/json",
		"Content-Type": "application/json",
	};
}

export function getAuthJsonHeaders(): Record<string, string> {
	const headers = getJsonHeaders();
	const authToken = getCookie("AUTH_TOKEN");

	if (authToken) {
		headers.Authorization = authToken;
	}

	return headers;
}

export function getLogoutHeaders(): Record<string, string> {
	const headers = getAuthJsonHeaders();
	const refreshToken = getCookie("REFRESH_TOKEN");

	if (refreshToken) {
		headers["X-Refresh-Token"] = refreshToken;
	}

	return headers;
}

export function hasAuthToken(): boolean {
	return Boolean(getCookie("AUTH_TOKEN"));
}

export function hasRefreshToken(): boolean {
	return Boolean(getCookie("REFRESH_TOKEN"));
}
