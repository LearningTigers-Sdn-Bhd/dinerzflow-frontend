import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { tablePlanningKeys } from "@/server/api/table-planning";
import {
	createReservationFn,
	deleteReservationFn,
	extendReservationDurationFn,
	getReservationsFn,
	type ReservationSearch,
	suggestTablesFn,
	updateReservationFn,
} from "./functions";
import type { Reservation, ReservationFormOutput } from "./schema";

export const reservationsKeys = {
	all: ["table-reservations"] as const,
	lists: () => [...reservationsKeys.all, "list"] as const,
	list: (restaurantId: string, search: ReservationSearch) =>
		[...reservationsKeys.lists(), restaurantId, search] as const,
};

// Query Options
export const reservationsListQueryOptions = (
	restaurantId: string,
	search: ReservationSearch,
) =>
	queryOptions({
		queryKey: reservationsKeys.list(restaurantId, search),
		queryFn: () => getReservationsFn({ data: { restaurantId, search } }),
		// Reservations change often; keep data fresh for 15 seconds before
		// a background refetch is triggered on the next focus/mount.
		staleTime: 15_000,
	});

// Mutations
export const useCreateReservationMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (values: ReservationFormOutput) =>
			createReservationFn({ data: { restaurantId, values } }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: reservationsKeys.all });
			queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all });
		},
	});
};

export const useUpdateReservationMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			values,
		}: {
			id: string;
			values: Partial<ReservationFormOutput>;
		}) => updateReservationFn({ data: { restaurantId, id, values } }),
		onMutate: async ({ id, values }) => {
			// Cancel any outgoing refetches (so they don't overwrite our optimistic update)
			await queryClient.cancelQueries({ queryKey: reservationsKeys.all });

			// Snapshot the previous value
			const previousQueries = queryClient.getQueriesData<{
				data: Reservation[];
			}>({ queryKey: reservationsKeys.lists() });

			// Optimistically update to the new value in all matched lists
			queryClient.setQueriesData<{ data: Reservation[] }>(
				{ queryKey: reservationsKeys.lists() },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.map((res) =>
							res.id === id ? { ...res, ...values } : res,
						),
					};
				},
			);

			// Return a context object with the snapshotted value
			return { previousQueries };
		},
		onError: (_err, _newValues, context) => {
			// If the mutation fails, use the context returned from onMutate to roll back
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSettled: () => {
			// Always refetch after error or success to guarantee we are in sync with the server
			queryClient.invalidateQueries({ queryKey: reservationsKeys.all });
			queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all });
		},
	});
};

export const useDeleteReservationMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			deleteReservationFn({ data: { restaurantId, id } }),
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey: reservationsKeys.all });

			const previousQueries = queryClient.getQueriesData<{
				data: Reservation[];
			}>({ queryKey: reservationsKeys.lists() });

			queryClient.setQueriesData<{ data: Reservation[] }>(
				{ queryKey: reservationsKeys.lists() },
				(old) => {
					if (!old) return old;
					return {
						...old,
						data: old.data.filter((res) => res.id !== id),
					};
				},
			);

			return { previousQueries };
		},
		onError: (_err, _id, context) => {
			if (context?.previousQueries) {
				for (const [queryKey, previousData] of context.previousQueries) {
					queryClient.setQueryData(queryKey, previousData);
				}
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: reservationsKeys.all });
			queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all });
		},
	});
};

export const useExtendReservationDurationMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			additional_minutes,
		}: {
			id: string;
			additional_minutes: number;
		}) =>
			extendReservationDurationFn({
				data: { restaurantId, id, additional_minutes },
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: reservationsKeys.all });
			queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all });
		},
	});
};

export const useSuggestTablesMutation = (restaurantId: string) => {
	return useMutation({
		mutationFn: (data: {
			date: string;
			shift: string;
			time: string;
			party_size: number;
		}) => suggestTablesFn({ data: { restaurantId, ...data } }),
	});
};
