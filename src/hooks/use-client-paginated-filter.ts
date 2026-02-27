import { useMemo } from "react";

interface PaginatedSearch {
	page?: number;
	per_page?: number;
	[key: string]: unknown;
}

interface UseClientPaginatedFilterResult<TData> {
	filtered: TData[];
	paginatedData: TData[];
	pageCount: number;
}

/**
 * Applies a caller-supplied filter function to a live collection, then slices
 * the result into a single page. Designed for use with useLiveSuspenseQuery
 * collections that are filtered and paginated client-side from URL search params.
 *
 * @param items   - Full unfiltered collection from the live query
 * @param search  - Current route search params (must include `page` and `per_page`)
 * @param filterFn - Pure function that filters items based on search params
 */
export function useClientPaginatedFilter<
	TData,
	TSearch extends PaginatedSearch,
>(
	items: TData[],
	search: TSearch,
	filterFn: (items: TData[], search: TSearch) => TData[],
): UseClientPaginatedFilterResult<TData> {
	return useMemo(() => {
		const filtered = filterFn(items, search);
		const perPage = search.per_page ?? 10;
		const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
		const pageIndex = (search.page ?? 1) - 1;
		const paginatedData = filtered.slice(
			pageIndex * perPage,
			(pageIndex + 1) * perPage,
		);
		return { filtered, paginatedData, pageCount };
	}, [items, search, filterFn]);
}
