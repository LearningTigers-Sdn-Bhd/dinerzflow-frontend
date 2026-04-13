import { getRouteApi } from "@tanstack/react-router";
import type {
	ColumnFilterConfig,
	NavigateFn,
} from "@/hooks/use-table-url-state";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import type { VoucherBatchSearch } from "@/server/api/voucher-batches/schema";

const routeApi = getRouteApi(
	"/_authenticated/restaurants/$publicId/vouchers-sent",
);

const COLUMN_FILTERS: ColumnFilterConfig[] = [
	{ columnId: "event_message", searchKey: "q", type: "string" },
];

export function useVoucherBatchesTableUrlState(search: VoucherBatchSearch) {
	const navigate = routeApi.useNavigate();
	return useTableUrlState({
		search,
		navigate: navigate as NavigateFn,
		pagination: { defaultPage: 1, defaultPageSize: 15 },
		sorting: { defaultSortBy: "created_at", defaultSortOrder: "desc" },
		columnFilters: COLUMN_FILTERS,
	});
}
