import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import {
	createSectionFn,
	createTableFn,
	deleteSectionFn,
	deleteTableFn,
	getSectionsFn,
	getTablesFn,
	updateSectionFn,
	updateTableFn,
} from "./functions";
import type { SectionFormOutput, TableFormOutput } from "./schema";

export const tablePlanningKeys = {
	all: ["table-planning"] as const,
	sections: (restaurantId: string) =>
		[...tablePlanningKeys.all, "sections", restaurantId] as const,
	// Base key (no params) — used by mutations for prefix-matched invalidation.
	// Pass params to scope a specific parameterised variant.
	tables: (
		restaurantId: string,
		sectionId: string,
		params?: { date?: string; shift?: string; time?: string },
	) =>
		[
			...tablePlanningKeys.all,
			"tables",
			restaurantId,
			sectionId,
			params ?? {},
		] as const,
};

// Query Options
export const sectionsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: tablePlanningKeys.sections(restaurantId),
		queryFn: () => getSectionsFn({ data: { restaurantId } }),
		staleTime: 60_000,
	});

export const tablesQueryOptions = (
	restaurantId: string,
	sectionId: string,
	date?: string,
	shift?: "breakfast" | "lunch" | "dinner",
	time?: string,
) =>
	queryOptions({
		queryKey: tablePlanningKeys.tables(restaurantId, sectionId, {
			date,
			shift,
			time,
		}),
		queryFn: () =>
			getTablesFn({ data: { restaurantId, sectionId, date, shift, time } }),
		staleTime: 60_000,
	});

// Mutations
export const useCreateSectionMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (values: SectionFormOutput) =>
			createSectionFn({ data: { restaurantId, values } }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: tablePlanningKeys.sections(restaurantId),
			});
		},
	});
};

export const useUpdateSectionMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, values }: { id: string; values: SectionFormOutput }) =>
			updateSectionFn({ data: { restaurantId, id, values } }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: tablePlanningKeys.sections(restaurantId),
			});
		},
	});
};

export const useDeleteSectionMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteSectionFn({ data: { restaurantId, id } }),
		onSuccess: (_data, id) => {
			queryClient.invalidateQueries({
				queryKey: tablePlanningKeys.sections(restaurantId),
			});
			// Remove stale tables cache for the deleted section
			queryClient.removeQueries({
				queryKey: tablePlanningKeys.tables(restaurantId, id),
			});
		},
	});
};

export const useCreateTableMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			sectionId,
			values,
		}: {
			sectionId: string;
			values: TableFormOutput;
		}) => createTableFn({ data: { restaurantId, sectionId, values } }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: tablePlanningKeys.tables(restaurantId, variables.sectionId),
			});
		},
	});
};

export const useUpdateTableMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			sectionId,
			id,
			values,
		}: {
			sectionId: string;
			id: number;
			values: Partial<TableFormOutput>;
		}) => updateTableFn({ data: { restaurantId, sectionId, id, values } }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: tablePlanningKeys.tables(restaurantId, variables.sectionId),
			});
		},
	});
};

export const useDeleteTableMutation = (restaurantId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ sectionId, id }: { sectionId: string; id: number }) =>
			deleteTableFn({ data: { restaurantId, sectionId, id } }),
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: tablePlanningKeys.tables(restaurantId, variables.sectionId),
			});
		},
	});
};
