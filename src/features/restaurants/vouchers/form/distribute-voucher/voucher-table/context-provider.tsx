import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import { useVouchersPickerSearch } from "@/features/restaurants/vouchers/hooks/use-vouchers-picker-search";
import { vouchersListQueryOptions } from "@/server/api/vouchers";
import type { Voucher } from "@/server/api/vouchers/schema";

interface UseVoucherTableStateParams {
	restaurantId: string;
	selectedIds: Map<string, Voucher>;
	onSelectionChange: (updated: Map<string, Voucher>) => void;
}

export function useVoucherTableState({
	restaurantId,
	selectedIds,
	onSelectionChange,
}: UseVoucherTableStateParams) {
	const pickerSearch = useVouchersPickerSearch();
	const { search, ...tableState } = pickerSearch;

	const { data, isLoading } = useQuery({
		...vouchersListQueryOptions(restaurantId, search),
		placeholderData: keepPreviousData,
	});

	const vouchers = data?.data ?? [];
	const pageCount = data?.meta?.totalPages ?? 1;

	const rowSelection = useMemo<RowSelectionState>(
		() => Object.fromEntries([...selectedIds.keys()].map((k) => [k, true])),
		[selectedIds],
	);

	const getRowId = useCallback((row: Voucher) => row.public_id, []);

	const onRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback(
		(updater) => {
			const next =
				typeof updater === "function" ? updater(rowSelection) : updater;
			const updated = new Map(selectedIds);

			for (const [id, selected] of Object.entries(next)) {
				if (selected) {
					if (!updated.has(id)) {
						const voucher = vouchers.find((v) => v.public_id === id);
						if (voucher) updated.set(id, voucher);
					}
				} else {
					updated.delete(id);
				}
			}

			for (const v of vouchers) {
				if (!next[v.public_id]) {
					updated.delete(v.public_id);
				}
			}

			onSelectionChange(updated);
		},
		[rowSelection, selectedIds, vouchers, onSelectionChange],
	);

	return {
		vouchers,
		pageCount,
		isLoading,
		rowSelection,
		onRowSelectionChange,
		getRowId,
		tableState,
	};
}
