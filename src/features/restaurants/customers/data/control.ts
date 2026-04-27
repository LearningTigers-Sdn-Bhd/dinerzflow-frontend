import {
	Archive,
	CalendarDays,
	LayoutGrid,
	Mars,
	User,
	Venus,
	VenusAndMars,
} from "lucide-react";
import type { DataTableConfig } from "@/components/data-table";

export const customersTableConfig: DataTableConfig = {
	search: {
		columnId: "email",
		placeholder: "Search by email or phone...",
		debounceMs: 400,
	},
	filters: [
		{
			columnId: "lifecycle_state",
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
		{
			columnId: "age",
			title: "Age Range",
			variant: "single",
			options: [
				{ label: "Below 18", value: "below_18", icon: User },
				{ label: "20s", value: "20s", icon: User },
				{ label: "30s", value: "30s", icon: User },
				{ label: "40s", value: "40s", icon: User },
				{ label: "Above 50", value: "above_50", icon: User },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
		{
			columnId: "birth_date",
			title: "Birth Month",
			variant: "single",
			options: [
				{ label: "January", value: "1", icon: CalendarDays },
				{ label: "February", value: "2", icon: CalendarDays },
				{ label: "March", value: "3", icon: CalendarDays },
				{ label: "April", value: "4", icon: CalendarDays },
				{ label: "May", value: "5", icon: CalendarDays },
				{ label: "June", value: "6", icon: CalendarDays },
				{ label: "July", value: "7", icon: CalendarDays },
				{ label: "August", value: "8", icon: CalendarDays },
				{ label: "September", value: "9", icon: CalendarDays },
				{ label: "October", value: "10", icon: CalendarDays },
				{ label: "November", value: "11", icon: CalendarDays },
				{ label: "December", value: "12", icon: CalendarDays },
				{ label: "All", value: "all", icon: LayoutGrid },
			],
		},
	],
	sorts: [
		{ columnId: "loyalty_points", label: "Loyalty Points" },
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
