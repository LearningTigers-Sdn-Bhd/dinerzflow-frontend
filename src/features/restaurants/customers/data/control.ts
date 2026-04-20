import { Archive, LayoutGrid, Mars, Venus, VenusAndMars } from "lucide-react";
import type { DataTableConfig } from "@/components/data-table";

export const customersTableConfig: DataTableConfig = {
	search: {
		columnId: "email",
		placeholder: "Search by email or phone...",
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
	sorts: [
		{ columnId: "created_at", label: "Joined" },
		{ columnId: "email", label: "Email" },
		{ columnId: "age", label: "Age" },
		{ columnId: "birth_date", label: "Birth Date" },
	],
	skeleton: {
		rows: 5,
		columns: 7,
		cards: 4,
		filterCount: 1,
	},
	empty: {
		title: "No customers found",
		description: "You haven't added any customers for this restaurant yet.",
	},
};
