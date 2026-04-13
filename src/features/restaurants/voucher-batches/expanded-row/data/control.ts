import type { DataTableConfig } from "@/components/data-table";
import type { CustomerDetail } from "./columns";

export const recipientsTableConfig: Partial<DataTableConfig<CustomerDetail>> = {
	search: {
		columnId: "name",
		placeholder: "Filter recipients by name...",
	},
	empty: {
		title: "No recipients found",
	},
};
