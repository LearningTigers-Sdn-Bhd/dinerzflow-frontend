import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFilterConfig,
	NavigateFn,
} from "@/hooks/use-table-url-state";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import type { RestaurantMemberSearch } from "@/server/api/restaurant-team/schema";

const routeApi = getRouteApi("/_authenticated/restaurants/$publicId/team");

const COLUMN_FILTERS: ColumnFilterConfig[] = [
	{ columnId: "role", searchKey: "role", type: "array", default: "all" },
	{ columnId: "name", searchKey: "q", type: "string" },
];

export function useRestaurantTeamUrlState(search: RestaurantMemberSearch) {
	const navigate = routeApi.useNavigate();
	return useTableUrlState({
		search,
		navigate: navigate as NavigateFn,
		pagination: { defaultPage: 1, defaultPageSize: 10 },
		sorting: { defaultSortBy: "created_at", defaultSortOrder: "desc" },
		columnFilters: COLUMN_FILTERS,
	});
}
