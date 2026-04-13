import { useSuspenseQuery } from "@tanstack/react-query";
import { Archive, LayoutGrid, Mars, Venus, VenusAndMars } from "lucide-react";
import { useMemo } from "react";
import {
	type DataTableConfig,
	DataTableLayout,
	DataTableProvider,
	DataTableSkeleton,
} from "@/components/data-table";
import type { Customer } from "@/server/api/customers/schema";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import { buildCustomerColumns } from "./columns";
import { useCustomerTableState } from "./context-provider";
import { CustomersPickerMobileList } from "./mobile-list";

const customerTableConfig: DataTableConfig<Customer> = {
	search: {
		columnId: "email",
		placeholder: "Search by name, email, or phone...",
		debounceMs: 400,
	},
	filters: [
		{
			columnId: "status",
			title: "Status",
			variant: "single",
			options: [
				{ label: "Active", value: "active", icon: LayoutGrid },
				{ label: "Archived", value: "archived", icon: Archive },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
		{
			columnId: "gender",
			title: "Gender",
			variant: "single",
			options: [
				{ label: "Male", value: "male", icon: Mars },
				{ label: "Female", value: "female", icon: Venus },
				{ label: "Other", value: "other", icon: VenusAndMars },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
	],
};

interface CustomersPickerTableProps {
	restaurantId: string;
	selectedIds: Map<string, Customer>;
	onSelectionChange: (updated: Map<string, Customer>) => void;
	ownershipMap: Map<string, string[]>;
	selectedVouchersCount: number;
}

export function CustomersPickerTable({
	restaurantId,
	selectedIds,
	onSelectionChange,
	ownershipMap,
	selectedVouchersCount,
}: CustomersPickerTableProps) {
	const {
		customers,
		pageCount,
		isLoading,
		rowSelection,
		onRowSelectionChange,
		getRowId,
		tableState,
	} = useCustomerTableState({
		restaurantId,
		selectedIds,
		onSelectionChange,
		ownershipMap,
		selectedVouchersCount,
	});

	const { data: restaurantData } = useSuspenseQuery(
		restaurantQueryOptions(restaurantId),
	);
	const restaurant = restaurantData.data;

	// Rebuild columns whenever ownershipMap or customLabels reference changes
	const columns = useMemo(
		() => buildCustomerColumns(ownershipMap, restaurant.custom_labels ?? []),
		[ownershipMap, restaurant.custom_labels],
	);

	if (isLoading) {
		return <DataTableSkeleton columnCount={6} rowCount={5} />;
	}

	return (
		<DataTableProvider
			data={customers}
			columns={columns}
			config={customerTableConfig}
			getRowId={getRowId}
			entityName="Customer"
			enableRowSelection
			enableRowSelectionFn={() => true}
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
			<DataTableLayout<Customer>
				mobileList={
					<CustomersPickerMobileList
						ownershipMap={ownershipMap}
						restaurant={restaurant}
					/>
				}
				showBulkActions={false}
			/>
		</DataTableProvider>
	);
}
