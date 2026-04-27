import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type { RestaurantMember, RestaurantMemberSearch } from "./schema";

export const getRestaurantTeamFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { publicId: string; search: RestaurantMemberSearch }) => d,
	)
	.handler(
		async ({
			data,
		}): Promise<{ data: RestaurantMember[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			searchParams.append("restaurant_id", data.publicId);
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined && value !== "all") {
					searchParams.append(key, String(value));
				}
			}

			const result = await apiRequest.get<RestaurantMember[]>(
				`${getApiBaseUrl()}/api/v2/restaurant_memberships`,
				{
					headers: getAuthJsonHeaders(),
					searchParams,
				},
			);

			return {
				data: result.data ?? [],
				meta: result.meta as PaginationMeta,
			};
		},
	);

export const getAvailableUsersFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; q?: string }) => d)
	.handler(
		async ({
			data,
		}): Promise<{
			data: {
				id: number;
				name: string;
				email: string;
				phone_number: string;
				role: string;
			}[];
		}> => {
			const searchParams = new URLSearchParams();
			if (data.q) searchParams.append("q", data.q);

			const result = await apiRequest.get<
				{
					id: number;
					name: string;
					email: string;
					phone_number: string;
					role: string;
				}[]
			>(
				`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/available-users`,
				{
					headers: getAuthJsonHeaders(),
					searchParams,
				},
			);
			return { data: result.data };
		},
	);

export const addRestaurantMemberFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; email: string; role: string }) => data,
	)
	.handler(async ({ data }): Promise<{ data: RestaurantMember }> => {
		const result = await apiRequest.post<RestaurantMember>(
			`${getApiBaseUrl()}/api/v2/restaurant_memberships`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					restaurant_id: data.restaurantId,
					email: data.email,
					role: data.role,
				},
			},
		);
		return { data: result.data };
	});

export const createMemberFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			restaurantId: string;
			role: string;
			user: {
				email: string;
				name: string;
				phone_number?: string;
				password?: string;
				password_confirmation?: string;
			};
		}) => data,
	)
	.handler(async ({ data }): Promise<{ data: RestaurantMember }> => {
		const result = await apiRequest.post<RestaurantMember>(
			`${getApiBaseUrl()}/api/v2/restaurants/${data.restaurantId}/members`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					...data.user,
					role: data.role,
				},
			},
		);
		return { data: result.data };
	});

export const updateRestaurantMemberFn = createServerFn({ method: "POST" })
	.inputValidator((data: { id: number; role: string }) => data)
	.handler(async ({ data }): Promise<{ data: RestaurantMember }> => {
		const result = await apiRequest.patch<RestaurantMember>(
			`${getApiBaseUrl()}/api/v2/restaurant_memberships/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
				json: { role: data.role },
			},
		);
		return { data: result.data };
	});

export const removeRestaurantMemberFn = createServerFn({ method: "POST" })
	.inputValidator((id: number) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		await apiRequest.delete(
			`${getApiBaseUrl()}/api/v2/restaurant_memberships/${id}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { success: true };
	});
