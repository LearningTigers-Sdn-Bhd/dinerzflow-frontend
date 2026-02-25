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
import type { PremiseMember } from "@/server/api/premise-team/schema";
import { PremiseMemberCard } from "./card";
import { getPremiseTeamColumns } from "./data/columns";
import { premiseTeamTableConfig } from "./data/control";

interface PremiseTeamTableProps {
	data: PremiseMember[];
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

export function PremiseTeamTable({
	data,
	pageCount,
	controlled,
}: PremiseTeamTableProps) {
	const columns = useMemo(() => getPremiseTeamColumns(), []);

	return (
		<DataTableProvider<PremiseMember>
			data={data}
			columns={columns}
			config={premiseTeamTableConfig}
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
	const { table } = useDataTableContext<PremiseMember>();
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
	const { table } = useDataTableContext<PremiseMember>();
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
	const { table } = useDataTableContext<PremiseMember>();
	const rows = table.getRowModel().rows;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<PremiseMemberCard key={row.id} member={row.original} />
			))}
		</div>
	);
}
