import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFiltersState,
	OnChangeFn,
	PaginationState,
	SortingState,
} from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import {
	type PremiseSearch,
	premiseSearchDefaults,
} from "@/server/api/premises/schema";

const routeApi = getRouteApi("/_authenticated/premises/");

export function usePremisesTableUrlState(search: PremiseSearch) {
	const navigate = routeApi.useNavigate();

	const pagination = useMemo(
		() => ({
			pageIndex: search.page - 1,
			pageSize: search.per_page,
		}),
		[search.page, search.per_page],
	);

	const sorting = useMemo(
		() => [{ id: search.sort_by, desc: search.sort_order === "desc" }],
		[search.sort_by, search.sort_order],
	);

	const columnFilters = useMemo(
		() =>
			[
				{ id: "status", value: [search.status] },
				{ id: "active_status", value: [search.active_status] },
				{ id: "name", value: search.q },
			].filter((filter) => filter.value) as ColumnFiltersState,
		[search.status, search.active_status, search.q],
	);

	const onPaginationChange: OnChangeFn<PaginationState> = useCallback(
		(updater) => {
			const next =
				typeof updater === "function"
					? updater({
							pageIndex: search.page - 1,
							pageSize: search.per_page,
						})
					: updater;

			navigate({
				search: (prev) => ({
					...prev,
					page: next.pageIndex + 1,
					per_page: next.pageSize,
				}),
			});
		},
		[navigate, search.page, search.per_page],
	);

	const onSortingChange: OnChangeFn<SortingState> = useCallback(
		(updater) => {
			const next =
				typeof updater === "function"
					? updater([
							{ id: search.sort_by, desc: search.sort_order === "desc" },
						])
					: updater;

			navigate({
				search: (prev) => ({
					...prev,
					page: premiseSearchDefaults.page,
					sort_by: next[0]?.id ?? premiseSearchDefaults.sort_by,
					sort_order: next[0]?.desc ? "desc" : "asc",
				}),
			});
		},
		[navigate, search.sort_by, search.sort_order],
	);

	const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = useCallback(
		(updater) => {
			const currentFilters: ColumnFiltersState = [
				{ id: "status", value: [search.status] },
				{ id: "active_status", value: [search.active_status] },
				{ id: "name", value: search.q },
			].filter((filter) => filter.value) as ColumnFiltersState;

			const next =
				typeof updater === "function" ? updater(currentFilters) : updater;

			const visibilityFilter = next.find((filter) => filter.id === "status");
			const activityFilter = next.find(
				(filter) => filter.id === "active_status",
			);
			const searchFilter = next.find((filter) => filter.id === "name");

			navigate({
				search: (prev) => ({
					...prev,
					page: premiseSearchDefaults.page,
					status:
						((visibilityFilter?.value as string[])?.[0] as
							| "all"
							| "active"
							| "archived") ?? premiseSearchDefaults.status,
					active_status:
						((activityFilter?.value as string[])?.[0] as
							| "all"
							| "active"
							| "inactive") ?? premiseSearchDefaults.active_status,
					q: (searchFilter?.value as string) || undefined,
				}),
			});
		},
		[navigate, search.status, search.active_status, search.q],
	);

	return {
		pagination,
		sorting,
		columnFilters,
		onPaginationChange,
		onSortingChange,
		onColumnFiltersChange,
	};
}
