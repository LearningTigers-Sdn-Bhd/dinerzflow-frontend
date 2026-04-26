import ky from "ky";
import { refreshAuthTokenFn } from "@/server/api/auth/functions";
import { getAuthJsonHeaders } from "./server-request";

const AUTH_COOKIE_PREFIX = "AUTH_TOKEN=";
const AUTH_RETRY_HEADER = "x-auth-refresh-retried";

const apiKy = ky.create({
	hooks: {
		beforeRequest: [
			({ request }) => {
				const cookieHeader = request.headers.get("Cookie");
				if (!cookieHeader) {
					return;
				}

				if (
					cookieHeader.includes(`${AUTH_COOKIE_PREFIX}undefined`) ||
					cookieHeader.includes(`${AUTH_COOKIE_PREFIX}null`) ||
					cookieHeader.trim() === AUTH_COOKIE_PREFIX
				) {
					request.headers.delete("Cookie");
				}
			},
		],
		afterResponse: [
			async ({ request, options, response }) => {
				const isRefreshRequest = request.url.includes("/api/v2/auth/refresh");

				if (
					response.status === 401 &&
					!request.headers.has(AUTH_RETRY_HEADER) &&
					!isRefreshRequest
				) {
					try {
						// Attempt to refresh the token
						const { token } = await refreshAuthTokenFn();

						// Retry the request with new headers
						const retriedRequest = new Request(request);
						retriedRequest.headers.set(AUTH_RETRY_HEADER, "1");

						const newHeaders = getAuthJsonHeaders();
						if (token) {
							newHeaders.Authorization = token;
						}

						for (const [key, value] of Object.entries(newHeaders)) {
							retriedRequest.headers.set(key, value);
						}

						return ky(retriedRequest, options);
					} catch (error) {
						// If refresh fails, let the 401 propagate
						console.error("Silent refresh failed:", error);
					}
				}
				return response;
			},
		],
	},
});

export default apiKy;
