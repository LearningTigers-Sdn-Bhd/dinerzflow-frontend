import { createServerFn } from "@tanstack/react-start";
import ky from "@/server/lib/ky";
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
		if (data.search.date) searchParams.append("date", data.search.date);
		if (data.search.section_id)
			searchParams.append("section_id", data.search.section_id);
		if (data.search.shift) searchParams.append("shift", data.search.shift);

		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/reservations?${searchParams}`,
				{ headers: getAuthJsonHeaders() },
			)
			.json();
	});

export const createReservationFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; values: ReservationFormOutput }) => d,
	)
	.handler(async ({ data }): Promise<{ data: Reservation }> => {
		const { table_ids, end_time: _endTime, ...rest } = data.values;
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/reservations`,
				{
					headers: getAuthJsonHeaders(),
					json: {
						reservation: rest,
						table_ids: table_ids,
					},
				},
			)
			.json();
	});

export const updateReservationFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: {
			restaurantId: string;
			id: number;
			values: Partial<ReservationFormOutput>;
		}) => d,
	)
	.handler(async ({ data }): Promise<{ data: Reservation }> => {
		const { table_ids, end_time: _endTime, ...rest } = data.values;
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/reservations/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
					json: {
						reservation: rest,
						table_ids: table_ids,
					},
				},
			)
			.json();
	});

export const deleteReservationFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/reservations/${data.id}`,
				{ headers: getAuthJsonHeaders() },
			)
			.json();
	});

export const extendReservationDurationFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id: number; additional_minutes: number }) => d,
	)
	.handler(async ({ data }): Promise<{ data: Reservation }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/reservations/${data.id}/extend_duration`,
				{
					headers: getAuthJsonHeaders(),
					json: { additional_minutes: data.additional_minutes },
				},
			)
			.json();
	});

export const suggestTablesFn = createServerFn({ method: "POST" })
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
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/reservations/suggest_tables`,
				{
					headers: getAuthJsonHeaders(),
					json: data,
				},
			)
			.json();
	});
