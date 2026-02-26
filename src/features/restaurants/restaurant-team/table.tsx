import {
	type ColumnFiltersState,
	flexRender,
	type OnChangeFn,
	type PaginationState,
	type SortingState,
} from "@tanstack/react-table";
import { useMemo } from "react";
import {
	DataTableEmpty,
	DataTablePagination,
	DataTableProvider,
	DataTableToolbar,
	DataTableView,
	useDataTableContext,
} from "@/components/data-table";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
import { RestaurantMemberCard } from "./card";
import { getRestaurantTeamColumns } from "./data/columns";
import { restaurantTeamTableConfig } from "./data/control";

interface RestaurantTeamTableProps {
	data: RestaurantMember[];
	pageCount: number;
	controlled: {
		pagination: PaginationState;
		sorting: SortingState;
		columnFilters: ColumnFiltersState;
		onPaginationChange: OnChangeFn<PaginationState>;
		onSortingChange: OnChangeFn<SortingState>;
		onColumnFiltersChange: OnChangeFn<ColumnFiltersState>;
	};
}

export function RestaurantTeamTable({
	data,
	pageCount,
	controlled,
}: RestaurantTeamTableProps) {
	const columns = useMemo(() => getRestaurantTeamColumns(), []);

	return (
		<DataTableProvider<RestaurantMember>
			data={data}
			columns={columns}
			config={restaurantTeamTableConfig}
			entityName="Member"
			enableRowSelection={false}
			controlled={{
				...controlled,
				manualFiltering: true,
				manualSorting: true,
				manualPagination: true,
				pageCount,
			}}
		>
			<div className="space-y-4">
				<DataTableToolbar />

				<DataTableView mode="desktop">
					<div className="rounded-md border bg-card overflow-hidden">
						<Table>
							<TableHeader className="bg-muted/50">
								<TeamTableHeader />
							</TableHeader>
							<TableBody>
								<TeamTableBody />
							</TableBody>
						</Table>
					</div>
				</DataTableView>

				<DataTableView mode="mobile">
					<TeamMobileList />
				</DataTableView>

				<DataTablePagination />
			</div>
		</DataTableProvider>
	);
}

function TeamTableHeader() {
	const { table } = useDataTableContext<RestaurantMember>();
	return (
		<>
			{table.getHeaderGroups().map((headerGroup) => (
				<TableRow key={headerGroup.id}>
					{headerGroup.headers.map((header) => (
						<TableHead key={header.id}>
							{header.isPlaceholder
								? null
								: flexRender(
										header.column.columnDef.header,
										header.getContext(),
									)}
						</TableHead>
					))}
				</TableRow>
			))}
		</>
	);
}

function TeamTableBody() {
	const { table } = useDataTableContext<RestaurantMember>();
	const rows = table.getRowModel().rows;

	if (rows.length === 0) {
		return (
			<TableRow>
				<TableCell
					colSpan={table.getAllColumns().length}
					className="h-[400px] text-center"
				>
					<DataTableEmpty />
				</TableCell>
			</TableRow>
		);
	}

	return (
		<>
			{rows.map((row) => (
				<TableRow key={row.id}>
					{row.getVisibleCells().map((cell) => (
						<TableCell key={cell.id}>
							{flexRender(cell.column.columnDef.cell, cell.getContext())}
						</TableCell>
					))}
				</TableRow>
			))}
		</>
	);
}

function TeamMobileList() {
	const { table } = useDataTableContext<RestaurantMember>();
	const rows = table.getRowModel().rows;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<RestaurantMemberCard key={row.id} member={row.original} />
			))}
		</div>
	);
}
