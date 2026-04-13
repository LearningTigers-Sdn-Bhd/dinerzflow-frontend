import type { ReactNode } from "react";
import { Table, TableBody, TableHeader } from "@/components/ui/table";
import { DataTableBulkActions } from "./bulk-actions";
import { DataTablePagination } from "./pagination";
import { DataTableBody, DataTableHeader } from "./table-parts";
import { DataTableToolbar } from "./toolbar";
import { DataTableView } from "./view";

interface DataTableLayoutProps {
	/** Rendered inside the mobile DataTableView */
	mobileList: ReactNode;
	/** Show bulk actions bar below pagination */
	showBulkActions?: boolean;
	/** Additional content rendered after pagination (before bulk actions) */
	children?: ReactNode;
	/** Hide pagination controls */
	hidePagination?: boolean;
}

/**
 * Standard data table layout: toolbar → desktop table → mobile list → pagination → bulk actions.
 * Eliminates the identical JSX structure repeated across RestaurantsTable, VouchersTable, and RestaurantTeamTable.
 */
export function DataTableLayout<TData>({
	mobileList,
	showBulkActions = false,
	children,
	hidePagination = false,
}: DataTableLayoutProps) {
	return (
		<div className="space-y-4">
			<DataTableToolbar />

			<DataTableView mode="desktop">
				<div className="overflow-x-auto rounded-md border bg-card">
					<Table>
						<TableHeader className="bg-muted/50">
							<DataTableHeader<TData> />
						</TableHeader>
						<TableBody>
							<DataTableBody<TData> />
						</TableBody>
					</Table>
				</div>
			</DataTableView>

			<DataTableView mode="mobile">{mobileList}</DataTableView>

			{!hidePagination && <DataTablePagination />}

			{children}

			{showBulkActions && <DataTableBulkActions />}
		</div>
	);
}
