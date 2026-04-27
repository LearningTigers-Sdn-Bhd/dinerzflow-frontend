import { useState } from "react";
import type {
	ColumnFilterConfig,
	NavigateFn,
} from "@/hooks/use-table-url-state";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import {
	type VoucherSearch,
	voucherSearchDefaults,
} from "@/server/api/vouchers/schema";

const COLUMN_FILTERS: ColumnFilterConfig[] = [
	{
		columnId: "lifecycle_state",
		searchKey: "lifecycle_state",
		type: "array",
		default: "active",
	},
	{ columnId: "name", searchKey: "q", type: "string" },
];

export function useVouchersPickerSearch() {
	const [search, setSearch] = useState<VoucherSearch>({
		...voucherSearchDefaults,
	});

	const navigate: NavigateFn = ({ search: updater }) => {
		setSearch((prev) => {
			const next =
				typeof updater === "function"
					? updater(prev as Record<string, unknown>)
					: updater;
			return { ...prev, ...(next as Partial<VoucherSearch>) };
		});
	};

	const tableState = useTableUrlState({
		search: search as Record<string, unknown>,
		navigate,
		pagination: { defaultPage: 1, defaultPageSize: 10 },
		sorting: { defaultSortBy: "valid_from", defaultSortOrder: "desc" },
		columnFilters: COLUMN_FILTERS,
	});

	return { ...tableState, search };
}
