import ky from "ky";
import { refreshAuthTokenFn } from "@/server/api/auth/functions";
import { getAuthJsonHeaders } from "./server-request";

const AUTH_COOKIE_PREFIX = "AUTH_TOKEN=";

const apiKy = ky.create({
	hooks: {
		beforeRequest: [
			(request) => {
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
			async (request, options, response) => {
				if (response.status === 401 && !options.retryCount) {
					try {
						// Attempt to refresh the token
						await refreshAuthTokenFn();

						// Retry the request with new headers
						const newHeaders = getAuthJsonHeaders();
						for (const [key, value] of Object.entries(newHeaders)) {
							request.headers.set(key, value);
						}

						return ky(request, { ...options, retryCount: 1 });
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
