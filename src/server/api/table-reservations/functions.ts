import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { Reservation, ReservationFormOutput } from "./schema";

export interface ReservationSearch {
	date?: string;
	section_id?: string;
	shift?: "breakfast" | "lunch" | "dinner";
}

export const getReservationsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; search: ReservationSearch }) => d)
	.handler(async ({ data }): Promise<{ data: Reservation[] }> => {
		const searchParams = new URLSearchParams();
		searchParams.append("restaurant_id", data.restaurantId);
		if (data.search.date) searchParams.append("date", data.search.date);
		if (data.search.section_id)
			searchParams.append("section_id", data.search.section_id);
		if (data.search.shift) searchParams.append("shift", data.search.shift);

		const result = await apiRequest.get<Reservation[]>(
			`${getApiBaseUrl()}/api/v2/tables/reservations/reservations`,
			{
				headers: getAuthJsonHeaders(),
				searchParams,
			},
		);
		return { data: result.data ?? [] };
	});

export const createReservationFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; values: ReservationFormOutput }) => d,
	)
	.handler(async ({ data }): Promise<{ data: Reservation }> => {
		const result = await apiRequest.post<Reservation>(
			`${getApiBaseUrl()}/api/v2/tables/reservations/reservations`,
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

export const updateReservationFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: {
			restaurantId: string;
			id: string;
			values: Partial<ReservationFormOutput>;
		}) => d,
	)
	.handler(async ({ data }): Promise<{ data: Reservation }> => {
		const result = await apiRequest.patch<Reservation>(
			`${getApiBaseUrl()}/api/v2/tables/reservations/reservations/${data.id}`,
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

export const deleteReservationFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: string }) => d)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/tables/reservations/reservations/${data.id}/status`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					restaurant_id: data.restaurantId,
					status: "cancelled",
				},
			},
		);
		return { success: true };
	});

export const extendReservationDurationFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id: string; additional_minutes: number }) => d,
	)
	.handler(async ({ data }): Promise<{ data: Reservation }> => {
		const result = await apiRequest.post<Reservation>(
			`${getApiBaseUrl()}/api/v2/tables/reservations/reservations/${data.id}/extensions`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					restaurant_id: data.restaurantId,
					additional_minutes: data.additional_minutes,
				},
			},
		);
		return { data: result.data };
	});

export const suggestTablesFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: {
			restaurantId: string;
			date: string;
			shift: string;
			time: string;
			party_size: number;
		}) => d,
	)
	.handler(async ({ data }): Promise<{ data: { table_ids: number[] } }> => {
		const searchParams = new URLSearchParams();
		searchParams.append("restaurant_id", data.restaurantId);
		searchParams.append("date", data.date);
		searchParams.append("shift", data.shift);
		searchParams.append("time", data.time);
		searchParams.append("party_size", String(data.party_size));

		const result = await apiRequest.get<{ table_ids: number[] }>(
			`${getApiBaseUrl()}/api/v2/tables/reservations/availability`,
			{
				headers: getAuthJsonHeaders(),
				searchParams,
			},
		);
		return { data: result.data };
	});
