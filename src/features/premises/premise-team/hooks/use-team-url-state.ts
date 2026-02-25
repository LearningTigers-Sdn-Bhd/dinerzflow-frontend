import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFiltersState,
	OnChangeFn,
	PaginationState,
	SortingState,
} from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import {
	type PremiseMemberSearch,
	premiseMemberSearchDefaults,
} from "@/server/api/premise-team/schema";

const routeApi = getRouteApi("/_authenticated/premises/$publicId/team");

export function usePremiseTeamUrlState(search: PremiseMemberSearch) {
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
					page: premiseMemberSearchDefaults.page,
					sort_by: next[0]?.id ?? premiseMemberSearchDefaults.sort_by,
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

			navigate({
				search: (prev) => ({
					...prev,
					page: premiseMemberSearchDefaults.page,
					role:
						((roleFilter?.value as string[])?.[0] as
							| "all"
							| "owner"
							| "admin"
							| "member") ?? premiseMemberSearchDefaults.role,
					q: (searchFilter?.value as string) || undefined,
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
