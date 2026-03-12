import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { tablePlanningKeys } from "@/server/api/table-planning";
import {
	createReservationFn,
	deleteReservationFn,
	getReservationsFn,
	type ReservationSearch,
	suggestTablesFn,
	updateReservationFn,
} from "./functions";
import type { ReservationFormOutput } from "./schema";

export const reservationsKeys = {
	all: ["table-reservations"] as const,
	list: (restaurantId: string, search: ReservationSearch) =>
		[...reservationsKeys.all, "list", restaurantId, search] as const,
};

// Query Options
export const reservationsListQueryOptions = (
	restaurantId: string,
	search: ReservationSearch,
) =>
	queryOptions({
		queryKey: reservationsKeys.list(restaurantId, search),
		queryFn: () => getReservationsFn({ data: { restaurantId, search } }),
		// Reservations change often; keep data fresh for 30 seconds before
		// a background refetch is triggered on the next focus/mount.
		staleTime: 30_000,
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
			id: number;
			values: Partial<ReservationFormOutput>;
		}) => updateReservationFn({ data: { restaurantId, id, values } }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: reservationsKeys.all });
			queryClient.invalidateQueries({ queryKey: tablePlanningKeys.all });
		},
	});
};

export const useDeleteReservationMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: number) =>
			deleteReservationFn({ data: { restaurantId, id } }),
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
