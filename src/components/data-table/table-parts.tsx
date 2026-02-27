import { flexRender } from "@tanstack/react-table";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useDataTableContext } from "./context";
import { DataTableEmpty } from "./empty";

export function DataTableHeader<TData>() {
	const { table } = useDataTableContext<TData>();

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

export function DataTableBody<TData>() {
	const { table, config } = useDataTableContext<TData>();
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
				<TableRow
					key={row.id}
					data-state={row.getIsSelected() && "selected"}
					className={cn(config?.onRowClick && "cursor-pointer")}
					onClick={() => config?.onRowClick?.(row.original)}
				>
					{row.getVisibleCells().map((cell) => (
						<TableCell
							key={cell.id}
							onClick={(e) => {
								if (
									cell.column.id === "select" ||
									cell.column.id === "actions"
								) {
									e.stopPropagation();
								}
							}}
						>
							{flexRender(cell.column.columnDef.cell, cell.getContext())}
						</TableCell>
					))}
				</TableRow>
			))}
		</>
	);
}
