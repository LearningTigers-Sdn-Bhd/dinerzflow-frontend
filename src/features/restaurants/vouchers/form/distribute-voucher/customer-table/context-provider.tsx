import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";
import { useCallback, useMemo } from "react";
import { useCustomersPickerSearch } from "@/features/restaurants/vouchers/hooks/use-customers-picker-search";
import { customersListQueryOptions } from "@/server/api/customers";
import type { Customer } from "@/server/api/customers/schema";

interface UseCustomerTableStateParams {
	restaurantId: string;
	selectedIds: Map<string, Customer>;
	onSelectionChange: (updated: Map<string, Customer>) => void;
	ownershipMap: Map<string, string[]>;
	selectedVouchersCount: number;
}

export function useCustomerTableState({
	restaurantId,
	selectedIds,
	onSelectionChange,
	ownershipMap,
	selectedVouchersCount,
}: UseCustomerTableStateParams) {
	const pickerSearch = useCustomersPickerSearch();
	const { search, ...tableState } = pickerSearch;

	const { data, isLoading } = useQuery({
		...customersListQueryOptions(restaurantId, search),
		placeholderData: keepPreviousData,
	});

	const customers = data?.data ?? [];
	const pageCount = data?.meta?.totalPages ?? 1;

	const rowSelection = useMemo<RowSelectionState>(
		() => Object.fromEntries([...selectedIds.keys()].map((k) => [k, true])),
		[selectedIds],
	);

	const getRowId = useCallback((row: Customer) => row.public_id, []);

	const onRowSelectionChange: OnChangeFn<RowSelectionState> = useCallback(
		(updater) => {
			const next =
				typeof updater === "function" ? updater(rowSelection) : updater;
			const updated = new Map(selectedIds);

			for (const [id, selected] of Object.entries(next)) {
				if (selected) {
					if (!updated.has(id)) {
						const customer = customers.find((c) => c.public_id === id);
						if (customer) updated.set(id, customer);
					}
				} else {
					updated.delete(id);
				}
			}

			for (const c of customers) {
				if (!next[c.public_id]) {
					updated.delete(c.public_id);
				}
			}

			onSelectionChange(updated);
		},
		[rowSelection, selectedIds, customers, onSelectionChange],
	);

	return {
		customers,
		pageCount,
		isLoading,
		rowSelection,
		onRowSelectionChange,
		getRowId,
		tableState,
		ownershipMap,
		selectedVouchersCount,
	};
}
