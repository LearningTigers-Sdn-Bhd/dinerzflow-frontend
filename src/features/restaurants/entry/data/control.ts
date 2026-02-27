import { Archive, Eye, LayoutGrid, Power, PowerOff } from "lucide-react";
import type { DataTableConfig } from "@/components/data-table";

export const restaurantsTableConfig: DataTableConfig = {
	search: {
		columnId: "name",
		placeholder: "Search restaurants by name...",
		debounceMs: 400,
	},
	filters: [
		{
			columnId: "status",
			title: "Visibility",
			variant: "single",
			options: [
				{ label: "Visible", value: "active", icon: Eye },
				{ label: "Archived", value: "archived", icon: Archive },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
		{
			columnId: "active_status",
			title: "Activity",
			variant: "single",
			options: [
				{ label: "Active", value: "active", icon: Power },
				{ label: "Inactive", value: "inactive", icon: PowerOff },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
	],
	sorts: [
		{ columnId: "created_at", label: "Date Created" },
		{ columnId: "name", label: "Name" },
	],
	skeleton: {
		rows: 10,
		columns: 5,
		cards: 4,
		filterCount: 1,
	},
	empty: {
		title: "No restaurants found",
		description:
			"You haven't added any business locations yet. Create your first restaurant to get started.",
	},
};
