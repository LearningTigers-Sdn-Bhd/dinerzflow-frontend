import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type {
	Section,
	SectionFormOutput,
	Table,
	TableFormOutput,
} from "./schema";

// Sections
export const getSectionsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(async ({ data }): Promise<{ data: Section[] }> => {
		const result = await apiRequest.get<Section[]>(
			`${getApiBaseUrl()}/api/v2/tables/management/sections`,
			{
				headers: getAuthJsonHeaders(),
				searchParams: { restaurant_id: data.restaurantId },
			},
		);
		return { data: result.data ?? [] };
	});

export const createSectionFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; values: SectionFormOutput }) => d)
	.handler(async ({ data }): Promise<{ data: Section }> => {
		const result = await apiRequest.post<Section>(
			`${getApiBaseUrl()}/api/v2/tables/management/sections`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					...data.values,
					restaurant_id: data.restaurantId,
				},
			},
		);
		return { data: result.data };
	});

export const updateSectionFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id: string; values: SectionFormOutput }) => d,
	)
	.handler(async ({ data }): Promise<{ data: Section }> => {
		const result = await apiRequest.patch<Section>(
			`${getApiBaseUrl()}/api/v2/tables/management/sections/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					...data.values,
					restaurant_id: data.restaurantId,
				},
			},
		);
		return { data: result.data };
	});

export const deleteSectionFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: string }) => d)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.delete(
			`${getApiBaseUrl()}/api/v2/tables/management/sections/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
				searchParams: { restaurant_id: data.restaurantId },
			},
		);
		return { success: true };
	});

// Tables
export const getTablesFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: {
			restaurantId: string;
			sectionId: string;
			date?: string;
			shift?: "breakfast" | "lunch" | "dinner";
			time?: string;
		}) => d,
	)
	.handler(async ({ data }): Promise<{ data: Table[] }> => {
		const searchParams = new URLSearchParams();
		searchParams.append("restaurant_id", data.restaurantId);
		searchParams.append("section_id", data.sectionId);
		if (data.date) searchParams.append("date", data.date);
		if (data.shift) searchParams.append("shift", data.shift);
		if (data.time) searchParams.append("time", data.time);

		const result = await apiRequest.get<Table[]>(
			`${getApiBaseUrl()}/api/v2/tables/management/tables`,
			{
				headers: getAuthJsonHeaders(),
				searchParams,
			},
		);
		return { data: result.data ?? [] };
	});

export const createTableFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; sectionId: string; values: TableFormOutput }) =>
			d,
	)
	.handler(async ({ data }): Promise<{ data: Table }> => {
		const result = await apiRequest.post<Table>(
			`${getApiBaseUrl()}/api/v2/tables/management/tables`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					...data.values,
					restaurant_id: data.restaurantId,
					section_id: data.sectionId,
				},
			},
		);
		return { data: result.data };
	});

export const updateTableFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: {
			restaurantId: string;
			sectionId: string;
			id: number;
			values: Partial<TableFormOutput>;
		}) => d,
	)
	.handler(async ({ data }): Promise<{ data: Table }> => {
		const result = await apiRequest.patch<Table>(
			`${getApiBaseUrl()}/api/v2/tables/management/tables/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					...data.values,
					restaurant_id: data.restaurantId,
				},
			},
		);
		return { data: result.data };
	});

export const deleteTableFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; sectionId: string; id: number }) => d,
	)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.delete(
			`${getApiBaseUrl()}/api/v2/tables/management/tables/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
				searchParams: { restaurant_id: data.restaurantId },
			},
		);
		return { success: true };
	});
