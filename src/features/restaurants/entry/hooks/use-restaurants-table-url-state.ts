import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFilterConfig,
	NavigateFn,
} from "@/hooks/use-table-url-state";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import type { RestaurantSearch } from "@/server/api/restaurants/schema";

const routeApi = getRouteApi("/_authenticated/restaurants/");

const COLUMN_FILTERS: ColumnFilterConfig[] = [
	{
		columnId: "lifecycle_state",
		searchKey: "lifecycle_state",
		type: "array",
		default: "active",
	},
	{ columnId: "name", searchKey: "q", type: "string" },
];

export function useRestaurantsTableUrlState(search: RestaurantSearch) {
	const navigate = routeApi.useNavigate();
	return useTableUrlState({
		search,
		navigate: navigate as NavigateFn,
		pagination: { defaultPage: 1, defaultPageSize: 10 },
		sorting: { defaultSortBy: "created_at", defaultSortOrder: "desc" },
		columnFilters: COLUMN_FILTERS,
	});
}
