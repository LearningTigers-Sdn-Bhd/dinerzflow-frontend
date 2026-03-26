import { getRouteApi } from "@tanstack/react-router";
import type { NavigateFn } from "@/hooks/use-table-url-state";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import type { ApiKeySearch } from "@/server/api/api-keys/schema";

const routeApi = getRouteApi("/_authenticated/settings/api-keys");

export function useApiKeysTableUrlState(search: ApiKeySearch) {
	const navigate = routeApi.useNavigate();
	return useTableUrlState({
		search,
		navigate: navigate as NavigateFn,
		pagination: { defaultPage: 1, defaultPageSize: 15 },
	});
}
