import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFiltersState,
	OnChangeFn,
	PaginationState,
	SortingState,
} from "@tanstack/react-table";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
	type RestaurantMemberSearch,
	restaurantMemberSearchDefaults,
} from "@/server/api/restaurant-team/schema";

const routeApi = getRouteApi("/_authenticated/restaurants/$publicId/team");
const SEARCH_DEBOUNCE_MS = 400;

export function useRestaurantTeamUrlState(search: RestaurantMemberSearch) {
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
				{ id: "role", value: [search.role] },
				{ id: "name", value: search.q },
			].filter((filter) => filter.value) as ColumnFiltersState,
		[search.role, search.q],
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
					page: restaurantMemberSearchDefaults.page,
					sort_by: next[0]?.id ?? restaurantMemberSearchDefaults.sort_by,
					sort_order: next[0]?.desc ? "desc" : "asc",
				}),
			});
		},
		[navigate, search.sort_by, search.sort_order],
	);

	const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = useCallback(
		(updater) => {
			const currentFilters: ColumnFiltersState = [
				{ id: "role", value: [search.role] },
				{ id: "name", value: search.q },
			].filter((filter) => filter.value) as ColumnFiltersState;

			const next =
				typeof updater === "function" ? updater(currentFilters) : updater;

			const roleFilter = next.find((filter) => filter.id === "role");
			const searchFilter = next.find((filter) => filter.id === "name");
			const nextRole =
				((roleFilter?.value as string[])?.[0] as
					| "all"
					| "owner"
					| "admin"
					| "member") ?? restaurantMemberSearchDefaults.role;
			const nextQuery = (searchFilter?.value as string) || undefined;

			const didRoleChange = nextRole !== search.role;
			const didQueryChange = (nextQuery ?? "") !== (search.q ?? "");

			const nextSearch = {
				page: restaurantMemberSearchDefaults.page,
				role: nextRole,
				q: nextQuery,
			};

			if (didQueryChange && !didRoleChange) {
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
		[navigate, search.role, search.q],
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
