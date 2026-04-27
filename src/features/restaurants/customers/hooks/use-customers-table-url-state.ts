import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFilterConfig,
	NavigateFn,
} from "@/hooks/use-table-url-state";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import type { CustomerSearch } from "@/server/api/customers/schema";

const routeApi = getRouteApi("/_authenticated/restaurants/$publicId/customers");

const COLUMN_FILTERS: ColumnFilterConfig[] = [
	{
		columnId: "lifecycle_state",
		searchKey: "lifecycle_state",
		type: "array",
		default: "active",
	},
	{
		columnId: "gender",
		searchKey: "gender",
		type: "array",
		default: "all",
	},
	{
		columnId: "age",
		searchKey: "age",
		type: "array",
		default: "all",
	},
	{
		columnId: "birth_date",
		searchKey: "birth_month",
		type: "array",
		default: "all",
	},
	{ columnId: "email", searchKey: "q", type: "string" },
];

export function useCustomersTableUrlState(search: CustomerSearch) {
	const navigate = routeApi.useNavigate();
	return useTableUrlState({
		search,
		navigate: navigate as NavigateFn,
		pagination: { defaultPage: 1, defaultPageSize: 10 },
		sorting: { defaultSortBy: "loyalty_points", defaultSortOrder: "desc" },
		columnFilters: COLUMN_FILTERS,
	});
}
