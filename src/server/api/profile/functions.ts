import { createServerFn } from "@tanstack/react-start";
import { HTTPError } from "ky";
import { type AuthUser, refreshAuthTokenFn } from "@/server/api/auth/functions";
import ky from "@/server/lib/ky";
import {
	getApiBaseUrl,
	getAuthJsonHeaders,
	hasAuthToken,
	hasRefreshToken,
} from "@/server/lib/server-request";

export type SessionResponse = {
	success: boolean;
	data: AuthUser;
};

export const updateProfileImageFn = createServerFn({ method: "POST" })
	.inputValidator((imageToken: string) => imageToken)
	.handler(async ({ data: imageToken }: { data: string }) => {
		try {
			const response = await ky.patch(
				`${getApiBaseUrl()}/api/v1/auth/profile_image`,
				{
					json: { image_token: imageToken },
					headers: getAuthJsonHeaders(),
				},
			);

			return response.json<{
				success: boolean;
				data: { image_token: string };
			}>();
		} catch (error) {
			if (error instanceof HTTPError) {
				const errorData = await error.response.json().catch(() => ({}));
				console.error("Rails Profile Update Error:", {
					status: error.response.status,
					data: errorData,
				});
				throw new Error(
					errorData.message || "Failed to update profile on backend",
				);
			}
			throw error;
		}
	});

export const getProfileFn = createServerFn({ method: "GET" }).handler(
	async () => {
		// If we don't have an auth token but have a refresh token, try to refresh first
		if (!hasAuthToken() && hasRefreshToken()) {
			try {
				await refreshAuthTokenFn();
			} catch (_e) {
				return null;
			}
		}

		if (!hasAuthToken()) {
			return null;
		}

		try {
			const response = await ky.get(`${getApiBaseUrl()}/api/v1/auth/me`, {
				headers: getAuthJsonHeaders(),
			});
			const result = await response.json<SessionResponse>();
			return result.data;
		} catch (error) {
			if (error instanceof HTTPError && error.response.status === 401) {
				// Access token might have expired, try refreshing
				if (hasRefreshToken()) {
					try {
						await refreshAuthTokenFn();
						// Retry the profile fetch with new token
						const retryResponse = await ky.get(
							`${getApiBaseUrl()}/api/v1/auth/me`,
							{
								headers: getAuthJsonHeaders(),
							},
						);
						const retryResult = await retryResponse.json<SessionResponse>();
						return retryResult.data;
					} catch (_refreshError) {
						return null;
					}
				}
				return null;
			}
			throw new Error("Unable to load session.");
		}
	},
);
