import { createServerFn } from "@tanstack/react-start";
import type { AuthUser } from "@/server/api/auth/functions";
import { apiRequest } from "@/server/lib/api-client";
import {
	getApiBaseUrl,
	getAuthJsonHeaders,
	hasAuthToken,
	hasRefreshToken,
} from "@/server/lib/server-request";

export const updateProfileImageFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(
		async ({
			data: formData,
		}): Promise<{
			success: boolean;
			data: { image_url: string | null | undefined };
		}> => {
			const { "Content-Type": _, ...headers } = getAuthJsonHeaders();
			const result = await apiRequest.patch<AuthUser>(
				`${getApiBaseUrl()}/api/v2/me`,
				{
					body: formData,
					headers,
				},
			);

			return {
				success: true,
				data: { image_url: result.data.image_url },
			};
		},
	);

export const getProfileFn = createServerFn({ method: "GET" }).handler(
	async () => {
		if (!hasAuthToken() && !hasRefreshToken()) {
			return null;
		}

		try {
			const result = await apiRequest.get<AuthUser>(
				`${getApiBaseUrl()}/api/v2/me`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			return result.data;
		} catch {
			return null;
		}
	},
);
