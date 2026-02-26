import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFiltersState,
	OnChangeFn,
	PaginationState,
	SortingState,
} from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
	type RestaurantSearch,
	restaurantSearchDefaults,
} from "@/server/api/restaurants/schema";

const routeApi = getRouteApi("/_authenticated/restaurants/");
const SEARCH_DEBOUNCE_MS = 400;

export function useRestaurantsTableUrlState(search: RestaurantSearch) {
	const navigate = routeApi.useNavigate();
	const searchDebounceRef = useRef<number | null>(null);

	useEffect(() => {
		return () => {
			if (searchDebounceRef.current !== null) {
				window.clearTimeout(searchDebounceRef.current);
			}
		};
	}, []);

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
					page: restaurantSearchDefaults.page,
					sort_by: next[0]?.id ?? restaurantSearchDefaults.sort_by,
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
			const nextStatus =
				((visibilityFilter?.value as string[])?.[0] as
					| "all"
					| "active"
					| "archived") ?? restaurantSearchDefaults.status;
			const nextActiveStatus =
				((activityFilter?.value as string[])?.[0] as
					| "all"
					| "active"
					| "inactive") ?? restaurantSearchDefaults.active_status;
			const nextQuery = (searchFilter?.value as string) || undefined;

			const didStatusChange = nextStatus !== search.status;
			const didActiveStatusChange = nextActiveStatus !== search.active_status;
			const didQueryChange = (nextQuery ?? "") !== (search.q ?? "");

			const nextSearch = {
				page: restaurantSearchDefaults.page,
				status: nextStatus,
				active_status: nextActiveStatus,
				q: nextQuery,
			};

			if (didQueryChange && !didStatusChange && !didActiveStatusChange) {
				if (searchDebounceRef.current !== null) {
					window.clearTimeout(searchDebounceRef.current);
				}

				searchDebounceRef.current = window.setTimeout(() => {
					navigate({
						replace: true,
						search: (prev) => ({
							...prev,
							...nextSearch,
						}),
					});
					searchDebounceRef.current = null;
				}, SEARCH_DEBOUNCE_MS);
				return;
			}

			navigate({
				search: (prev) => ({
					...prev,
					...nextSearch,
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
