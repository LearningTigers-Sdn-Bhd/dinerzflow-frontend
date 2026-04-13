import { useMemo } from "react";
import type { DataTableConfig } from "@/components/data-table";
import type { CustomerDetail } from "../data/columns";

export function useCustomerTableConfig() {
	return useMemo<DataTableConfig<CustomerDetail>>(
		() => ({
			search: {
				columnId: "name",
				placeholder: "Filter recipients by name...",
			},
			empty: {
				title: "No recipients found",
			},
		}),
		[],
	);
}
