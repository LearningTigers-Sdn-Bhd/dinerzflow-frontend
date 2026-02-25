import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type { PremiseMember, PremiseMemberSearch } from "./schema";

type PremiseTeamIndexRawResponse = {
	success?: boolean;
	data: PremiseMember[];
	meta?: {
		current_page?: number;
		total_pages?: number;
		total_count?: number;
		per_page?: number;
	};
};

export const getPremiseTeamFn = createServerFn({ method: "GET" })
	.inputValidator((d: { publicId: string; search: PremiseMemberSearch }) => d)
	.handler(
		async ({
			data,
		}): Promise<{ data: PremiseMember[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			searchParams.append("premise_id", data.publicId); // Backend set_premise handles public_id
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined && value !== "all") {
					searchParams.append(key, String(value));
				}
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/premise_assignments?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<PremiseTeamIndexRawResponse>();

			return {
				data: raw.data,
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
	.inputValidator((d: { premiseId: string; q?: string }) => d)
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
			searchParams.append("premise_id", data.premiseId);
			if (data.q) searchParams.append("q", data.q);

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/premise_assignments/available_users?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			return response.json();
		},
	);

export const addPremiseMemberFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { premiseId: string; email: string; role: string }) => data,
	)
	.handler(async ({ data }): Promise<{ data: PremiseMember }> => {
		return ky
			.post(`${getApiBaseUrl()}/api/v1/premise_assignments`, {
				headers: getAuthJsonHeaders(),
				json: {
					premise_assignment: {
						premise_id: data.premiseId,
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
			premiseId: string;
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
	.handler(async ({ data }): Promise<{ data: PremiseMember }> => {
		return ky
			.post(`${getApiBaseUrl()}/api/v1/premise_assignments/create_member`, {
				headers: getAuthJsonHeaders(),
				json: {
					premise_id: data.premiseId,
					role: data.role,
					user: data.user,
				},
			})
			.json();
	});

export const updatePremiseMemberFn = createServerFn({ method: "POST" })
	.inputValidator((data: { id: number; role: string }) => data)
	.handler(async ({ data }): Promise<{ data: PremiseMember }> => {
		return ky
			.patch(`${getApiBaseUrl()}/api/v1/premise_assignments/${data.id}`, {
				headers: getAuthJsonHeaders(),
				json: { premise_assignment: { role: data.role } },
			})
			.json();
	});

export const removePremiseMemberFn = createServerFn({ method: "POST" })
	.inputValidator((id: number) => id)
	.handler(async ({ data: id }): Promise<{ success: boolean }> => {
		return ky
			.delete(`${getApiBaseUrl()}/api/v1/premise_assignments/${id}`, {
				headers: getAuthJsonHeaders(),
			})
			.json();
	});
