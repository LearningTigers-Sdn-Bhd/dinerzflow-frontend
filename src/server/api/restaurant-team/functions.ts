import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type { RestaurantMember, RestaurantMemberSearch } from "./schema";

type RestaurantTeamIndexRawResponse = {
	success?: boolean;
	data: RestaurantMember[];
	meta?: {
		current_page?: number;
		total_pages?: number;
		total_count?: number;
		per_page?: number;
	};
};

export const getRestaurantTeamFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { publicId: string; search: RestaurantMemberSearch }) => d,
	)
	.handler(
		async ({
			data,
		}): Promise<{ data: RestaurantMember[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			searchParams.append("restaurant_id", data.publicId); // Backend set_restaurant handles public_id
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined && value !== "all") {
					searchParams.append(key, String(value));
				}
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/restaurant_assignments?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<RestaurantTeamIndexRawResponse>();

			return {
				data: raw.data ?? [],
				meta: {
					page: raw.meta?.current_page ?? 1,
					totalPages: raw.meta?.total_pages ?? 1,
					total: raw.meta?.total_count ?? 0,
					limit: raw.meta?.per_page ?? 10,
				},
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
			searchParams.append("restaurant_id", data.restaurantId);
			if (data.q) searchParams.append("q", data.q);

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/restaurant_assignments/available_users?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			return response.json();
		},
	);

export const addRestaurantMemberFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; email: string; role: string }) => data,
	)
	.handler(async ({ data }): Promise<{ data: RestaurantMember }> => {
		return ky
			.post(`${getApiBaseUrl()}/api/v1/restaurant_assignments`, {
				headers: getAuthJsonHeaders(),
				json: {
					restaurant_assignment: {
						restaurant_id: data.restaurantId,
						email: data.email,
						role: data.role,
					},
				},
			})
			.json();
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
		return ky
			.post(`${getApiBaseUrl()}/api/v1/restaurant_assignments/create_member`, {
				headers: getAuthJsonHeaders(),
				json: {
					restaurant_id: data.restaurantId,
					role: data.role,
					user: data.user,
				},
			})
			.json();
	});

export const updateRestaurantMemberFn = createServerFn({ method: "POST" })
	.inputValidator((data: { id: number; role: string }) => data)
	.handler(async ({ data }): Promise<{ data: RestaurantMember }> => {
		return ky
			.patch(`${getApiBaseUrl()}/api/v1/restaurant_assignments/${data.id}`, {
				headers: getAuthJsonHeaders(),
				json: { restaurant_assignment: { role: data.role } },
			})
			.json();
	});

export const removeRestaurantMemberFn = createServerFn({ method: "POST" })
	.inputValidator((id: number) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.delete(`${getApiBaseUrl()}/api/v1/restaurant_assignments/${id}`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});
