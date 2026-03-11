import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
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
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections`,
				{ headers: getAuthJsonHeaders() },
			)
			.json();
	});

export const createSectionFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; values: SectionFormOutput }) => d)
	.handler(async ({ data }): Promise<{ data: Section }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections`,
				{
					headers: getAuthJsonHeaders(),
					json: { section: data.values },
				},
			)
			.json();
	});

export const updateSectionFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id: string; values: SectionFormOutput }) => d,
	)
	.handler(async ({ data }): Promise<{ data: Section }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
					json: { section: data.values },
				},
			)
			.json();
	});

export const deleteSectionFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: string }) => d)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections/${data.id}`,
				{ headers: getAuthJsonHeaders() },
			)
			.json();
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
		if (data.date) searchParams.append("date", data.date);
		if (data.shift) searchParams.append("shift", data.shift);
		if (data.time) searchParams.append("time", data.time);

		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections/${data.sectionId}/tables?${searchParams}`,
				{ headers: getAuthJsonHeaders() },
			)
			.json();
	});

export const createTableFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; sectionId: string; values: TableFormOutput }) =>
			d,
	)
	.handler(async ({ data }): Promise<{ data: Table }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections/${data.sectionId}/tables`,
				{
					headers: getAuthJsonHeaders(),
					json: { table: data.values },
				},
			)
			.json();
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
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections/${data.sectionId}/tables/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
					json: { table: data.values },
				},
			)
			.json();
	});

export const deleteTableFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; sectionId: string; id: number }) => d,
	)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/sections/${data.sectionId}/tables/${data.id}`,
				{ headers: getAuthJsonHeaders() },
			)
			.json();
	});
