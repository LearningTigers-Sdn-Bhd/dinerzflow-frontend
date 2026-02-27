import type {
	ColumnFiltersState,
	OnChangeFn,
	PaginationState,
	SortingState,
	Table,
} from "@tanstack/react-table";
import { useEffect, useMemo } from "react";

type SearchRecord = Record<string, unknown>;

export type NavigateFn = (opts: {
	search:
		| true
		| SearchRecord
		| ((prev: SearchRecord) => Partial<SearchRecord> | SearchRecord);
	replace?: boolean;
}) => void;

type StringColumnFilterConfig = {
	columnId: string;
	searchKey: string;
	type?: "string";
	default?: string;
};

type ArrayColumnFilterConfig = {
	columnId: string;
	searchKey: string;
	type: "array";
	default?: string;
};

export type ColumnFilterConfig =
	| StringColumnFilterConfig
	| ArrayColumnFilterConfig;

type UseTableUrlStateParams = {
	search: SearchRecord;
	navigate: NavigateFn;
	pagination?: {
		pageKey?: string;
		pageSizeKey?: string;
		defaultPage?: number;
		defaultPageSize?: number;
	};
	sorting?: {
		sortByKey?: string;
		sortOrderKey?: string;
		defaultSortBy?: string;
		defaultSortOrder?: "asc" | "desc";
	};
	columnFilters?: ColumnFilterConfig[];
};

type UseTableUrlStateReturn = {
	columnFilters: ColumnFiltersState;
	onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
	sorting: SortingState;
	onSortingChange: OnChangeFn<SortingState>;
	pagination: PaginationState;
	onPaginationChange: OnChangeFn<PaginationState>;
	// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
	isFiltered: (table: Table<any>) => boolean;
	ensurePageInRange: (
		pageCount: number,
		opts?: { resetTo?: "first" | "last" },
	) => void;
};

/**
 * Runs ensurePageInRange whenever pageCount changes, replacing the identical
 * useEffect(ensurePageInRange, [ensurePageInRange, pageCount]) repeated in every table component.
 */
export function useEnsurePageInRange(
	ensurePageInRange: (pageCount: number) => void,
	pageCount: number,
) {
	useEffect(() => {
		ensurePageInRange(pageCount);
	}, [ensurePageInRange, pageCount]);
}

export function useTableUrlState(
	params: UseTableUrlStateParams,
): UseTableUrlStateReturn {
	const {
		search,
		navigate,
		pagination: paginationCfg,
		sorting: sortingCfg,
		columnFilters: columnFiltersCfg = [],
	} = params;

	const pageKey = paginationCfg?.pageKey ?? "page";
	const pageSizeKey = paginationCfg?.pageSizeKey ?? "per_page";
	const defaultPage = paginationCfg?.defaultPage ?? 1;
	const defaultPageSize = paginationCfg?.defaultPageSize ?? 10;

	const sortByKey = sortingCfg?.sortByKey ?? "sort_by";
	const sortOrderKey = sortingCfg?.sortOrderKey ?? "sort_order";
	const defaultSortBy = sortingCfg?.defaultSortBy;
	const defaultSortOrder = sortingCfg?.defaultSortOrder ?? "asc";

	// Pagination — URL-derived, strips defaults on write
	const pagination = useMemo<PaginationState>(() => {
		const rawPage = search[pageKey];
		const rawPageSize = search[pageSizeKey];
		const pageNum = typeof rawPage === "number" ? rawPage : defaultPage;
		const pageSizeNum =
			typeof rawPageSize === "number" ? rawPageSize : defaultPageSize;
		return { pageIndex: Math.max(0, pageNum - 1), pageSize: pageSizeNum };
	}, [search, pageKey, pageSizeKey, defaultPage, defaultPageSize]);

	const onPaginationChange: OnChangeFn<PaginationState> = (updater) => {
		const next = typeof updater === "function" ? updater(pagination) : updater;
		navigate({
			search: (prev) => ({
				...(prev as SearchRecord),
				[pageKey]:
					next.pageIndex + 1 === defaultPage ? undefined : next.pageIndex + 1,
				[pageSizeKey]:
					next.pageSize === defaultPageSize ? undefined : next.pageSize,
			}),
		});
	};

	// Sorting — URL-derived, strips defaults on write
	const sorting = useMemo<SortingState>(() => {
		const sortBy = search[sortByKey];
		const sortOrder = search[sortOrderKey];
		if (typeof sortBy !== "string" || !sortBy) return [];
		return [{ id: sortBy, desc: sortOrder === "desc" }];
	}, [search, sortByKey, sortOrderKey]);

	const onSortingChange: OnChangeFn<SortingState> = (updater) => {
		const next = typeof updater === "function" ? updater(sorting) : updater;
		// Empty array means "reset to defaults" — strip both sort params from URL
		if (next.length === 0) {
			navigate({
				search: (prev) => ({
					...(prev as SearchRecord),
					[pageKey]: undefined,
					[sortByKey]: undefined,
					[sortOrderKey]: undefined,
				}),
			});
			return;
		}
		const nextSortBy = next[0].id;
		const nextSortOrder: "asc" | "desc" = next[0].desc ? "desc" : "asc";
		navigate({
			search: (prev) => ({
				...(prev as SearchRecord),
				[pageKey]: undefined,
				[sortByKey]: nextSortBy === defaultSortBy ? undefined : nextSortBy,
				[sortOrderKey]:
					nextSortOrder === defaultSortOrder ? undefined : nextSortOrder,
			}),
		});
	};

	// Column filters — URL-derived, strips defaults on write
	const columnFilters = useMemo<ColumnFiltersState>(() => {
		const result: ColumnFiltersState = [];
		for (const cfg of columnFiltersCfg) {
			const raw = search[cfg.searchKey];
			if (cfg.type === "array") {
				if (!raw) continue;
				result.push({ id: cfg.columnId, value: [raw] });
			} else {
				if (typeof raw !== "string" || !raw.trim()) continue;
				result.push({ id: cfg.columnId, value: raw });
			}
		}
		return result;
	}, [search, columnFiltersCfg]);

	const onColumnFiltersChange: OnChangeFn<ColumnFiltersState> = (updater) => {
		const next =
			typeof updater === "function" ? updater(columnFilters) : updater;
		const patch: SearchRecord = {};

		for (const cfg of columnFiltersCfg) {
			const found = next.find((f) => f.id === cfg.columnId);
			if (cfg.type === "array") {
				const val = Array.isArray(found?.value)
					? (found.value as unknown[])[0]
					: undefined;
				patch[cfg.searchKey] = val === cfg.default ? undefined : val;
			} else {
				const val =
					typeof found?.value === "string" ? (found.value as string) : "";
				patch[cfg.searchKey] = val.trim() !== "" ? val : undefined;
			}
		}

		navigate({
			search: (prev) => ({
				...(prev as SearchRecord),
				[pageKey]: undefined,
				...patch,
			}),
		});
	};

	// isFiltered — derived from column filter config + sorting defaults + current table state.
	// Returns true when any filter or sort differs from its declared default.
	const isFiltered = useMemo(
		() =>
			// biome-ignore lint/suspicious/noExplicitAny: Table generic is contravariant; any is required for assignability
			(table: Table<any>): boolean => {
				const currentSorting = table.getState().sorting;
				if (currentSorting.length > 0) {
					const sort = currentSorting[0];
					const sortOrder: "asc" | "desc" = sort.desc ? "desc" : "asc";
					if (sort.id !== defaultSortBy || sortOrder !== defaultSortOrder) {
						return true;
					}
				}

				return columnFiltersCfg.some((cfg) => {
					const filter = table
						.getState()
						.columnFilters.find((f: { id: string }) => f.id === cfg.columnId);
					if (!filter) return false;
					if (cfg.type === "array") {
						const val = Array.isArray(filter.value)
							? (filter.value as unknown[])[0]
							: filter.value;
						return val !== undefined && val !== cfg.default;
					}
					return Boolean((filter.value as string)?.trim());
				});
			},
		// columnFiltersCfg is a module-level constant in each wrapper hook;
		// defaultSortBy/defaultSortOrder are primitives — all stable across renders.
		[columnFiltersCfg, defaultSortBy, defaultSortOrder],
	);

	const ensurePageInRange = (
		pageCount: number,
		opts: { resetTo?: "first" | "last" } = { resetTo: "first" },
	) => {
		const currentPage = search[pageKey];
		const pageNum = typeof currentPage === "number" ? currentPage : defaultPage;
		if (pageCount > 0 && pageNum > pageCount) {
			navigate({
				replace: true,
				search: (prev) => ({
					...(prev as SearchRecord),
					[pageKey]: opts.resetTo === "last" ? pageCount : undefined,
				}),
			});
		}
	};

	return {
		columnFilters,
		onColumnFiltersChange,
		sorting,
		onSortingChange,
		pagination,
		onPaginationChange,
		isFiltered,
		ensurePageInRange,
	};
}
