import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import {
	createReservationFn,
	deleteReservationFn,
	getReservationsFn,
	type ReservationSearch,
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
	});

// Mutations
export const useCreateReservationMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (values: ReservationFormOutput) =>
			createReservationFn({ data: { restaurantId, values } }),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: reservationsKeys.all });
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
		},
	});
};
