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
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }) => {
		try {
			const { "Content-Type": _, ...headers } = getAuthJsonHeaders();
			const response = await ky.patch(
				`${getApiBaseUrl()}/api/v1/auth/profile_image`,
				{
					body: formData,
					headers,
				},
			);

			return response.json<{
				success: boolean;
				data: { image_url: string };
			}>();
		} catch (error) {
			if (error instanceof HTTPError) {
				const errorData = (await error.response.json().catch(() => ({}))) as {
					message?: string;
				};
				console.error("Rails Profile Update Error:", {
					status: error.response.status,
					data: errorData,
				});
				throw new Error(
					errorData.message || "Failed to update profile image on backend",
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
		} catch {
			return null;
		}
	},
);
