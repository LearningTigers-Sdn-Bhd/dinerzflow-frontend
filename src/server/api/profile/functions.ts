import { createServerFn } from "@tanstack/react-start";
import { HTTPError } from "ky";
import type { AuthUser } from "@/server/api/auth/functions";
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
		if (!hasAuthToken() && !hasRefreshToken()) {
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
				return null;
			}
			throw new Error("Unable to load session.");
		}
	},
);
