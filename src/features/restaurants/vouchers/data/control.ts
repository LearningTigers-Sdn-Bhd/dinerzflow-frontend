import { Archive, LayoutGrid, Power } from "lucide-react";
import type { DataTableConfig } from "@/components/data-table";

export const vouchersTableConfig: DataTableConfig = {
	search: {
		columnId: "name",
		placeholder: "Search vouchers by name or code...",
		debounceMs: 400,
	},
	filters: [
		{
			columnId: "lifecycle_state",
			title: "Status",
			variant: "single",
			options: [
				{ label: "Active", value: "active", icon: Power },
				{ label: "Archived", value: "archived", icon: Archive },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
	],
	sorts: [
		{ columnId: "valid_from", label: "Start From" },
		{ columnId: "valid_until", label: "Finish Until" },
		{ columnId: "name", label: "Name" },
		{ columnId: "code", label: "Code" },
	],
	skeleton: {
		rows: 5,
		columns: 6,
		cards: 4,
		filterCount: 1,
	},
	empty: {
		title: "No vouchers found",
		description: "You haven't created any vouchers for this restaurant yet.",
	},
};
