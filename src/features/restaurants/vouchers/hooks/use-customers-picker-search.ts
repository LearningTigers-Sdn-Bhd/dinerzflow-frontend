import { useState } from "react";
import type {
	ColumnFilterConfig,
	NavigateFn,
} from "@/hooks/use-table-url-state";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import {
	type CustomerSearch,
	customerSearchDefaults,
} from "@/server/api/customers/schema";

const COLUMN_FILTERS: ColumnFilterConfig[] = [
	{ columnId: "status", searchKey: "status", type: "array", default: "active" },
	{
		columnId: "gender",
		searchKey: "gender",
		type: "array",
		default: "all",
	},
	{
		columnId: "age",
		searchKey: "age",
		type: "array",
		default: "all",
	},
	{
		columnId: "birth_date",
		searchKey: "birth_month",
		type: "array",
		default: "all",
	},
	{ columnId: "email", searchKey: "q", type: "string" },
];

export function useCustomersPickerSearch() {
	const [search, setSearch] = useState<CustomerSearch>({
		...customerSearchDefaults,
	});

	const navigate: NavigateFn = ({ search: updater }) => {
		setSearch((prev) => {
			const next =
				typeof updater === "function"
					? updater(prev as Record<string, unknown>)
					: updater;
			return { ...prev, ...(next as Partial<CustomerSearch>) };
		});
	};

	const tableState = useTableUrlState({
		search: search as Record<string, unknown>,
		navigate,
		pagination: { defaultPage: 1, defaultPageSize: 10 },
		sorting: { defaultSortBy: "loyalty_points", defaultSortOrder: "desc" },
		columnFilters: COLUMN_FILTERS,
	});

	return { ...tableState, search };
}
