import { LayoutGrid, Power, PowerOff } from "lucide-react";
import {
	type DataTableConfig,
	DataTableLayout,
	DataTableProvider,
	DataTableSkeleton,
} from "@/components/data-table";
import type { Voucher } from "@/server/api/vouchers/schema";
import { voucherColumns } from "./columns";
import { useVoucherTableState } from "./context-provider";
import { VoucherPickerMobileList } from "./mobile-list";

const voucherTableConfig: DataTableConfig<Voucher> = {
	search: {
		columnId: "name",
		placeholder: "Search by name or code...",
		debounceMs: 400,
	},
	filters: [
		{
			columnId: "lifecycle_state",
			title: "Status",
			variant: "single",
			options: [
				{ label: "Active", value: "active", icon: Power },
				{ label: "Archived", value: "archived", icon: PowerOff },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
	],
};

interface VoucherPickerTableProps {
	restaurantId: string;
	selectedIds: Map<string, Voucher>;
	onSelectionChange: (updated: Map<string, Voucher>) => void;
}

export function VoucherPickerTable({
	restaurantId,
	selectedIds,
	onSelectionChange,
}: VoucherPickerTableProps) {
	const {
		vouchers,
		pageCount,
		isLoading,
		rowSelection,
		onRowSelectionChange,
		getRowId,
		tableState,
	} = useVoucherTableState({ restaurantId, selectedIds, onSelectionChange });

	if (isLoading) {
		return <DataTableSkeleton columnCount={5} rowCount={5} />;
	}

	return (
		<DataTableProvider
			data={vouchers}
			columns={voucherColumns}
			config={voucherTableConfig}
			getRowId={getRowId}
			entityName="Voucher"
			enableRowSelection
			// Disable selection for vouchers that have reached their count_limit
			enableRowSelectionFn={(row) => {
				const v = row.original;
				if (!v.is_limited) return true;
				return (v.available_count ?? 1) > 0;
			}}
			controlled={{
				columnFilters: tableState.columnFilters,
				onColumnFiltersChange: tableState.onColumnFiltersChange,
				pagination: tableState.pagination,
				onPaginationChange: tableState.onPaginationChange,
				manualFiltering: true,
				manualPagination: true,
				pageCount,
				rowSelection,
				onRowSelectionChange,
			}}
		>
			<DataTableLayout<Voucher>
				mobileList={<VoucherPickerMobileList />}
				showBulkActions={false}
			/>
		</DataTableProvider>
	);
}
