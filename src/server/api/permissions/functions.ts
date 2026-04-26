import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import {
	getApiBaseUrl,
	getAuthJsonHeaders,
	hasAuthToken,
	hasRefreshToken,
} from "@/server/lib/server-request";
import {
	emptyPermissions,
	type Permissions,
	permissionsSchema,
} from "./schema";

export const getPermissionsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<Permissions> => {
		if (!hasAuthToken() && !hasRefreshToken()) {
			return emptyPermissions;
		}

		try {
			const result = await apiRequest.get<Permissions>(
				`${getApiBaseUrl()}/api/v2/me/permission`,
				{
					headers: getAuthJsonHeaders(),
				},
			);

			return permissionsSchema.parse(result.data);
		} catch {
			return emptyPermissions;
		}
	},
);
