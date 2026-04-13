import { flexRender } from "@tanstack/react-table";
import { Fragment } from "react";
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
					{headerGroup.headers.map((header) => {
						const sticky = header.column.columnDef.meta?.sticky;
						return (
							<TableHead
								key={header.id}
								className={cn(
									sticky &&
										"sticky z-20 bg-muted/95 shadow-[0_1px_0_0_hsl(var(--border))] backdrop-blur-sm",
									sticky === "left" && "left-0",
									sticky === "right" && "right-0",
								)}
							>
								{header.isPlaceholder
									? null
									: flexRender(
											header.column.columnDef.header,
											header.getContext(),
										)}
							</TableHead>
						);
					})}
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
				<Fragment key={row.id}>
					<TableRow
						data-state={row.getIsSelected() && "selected"}
						className={cn(config?.onRowClick && "cursor-pointer")}
						onClick={() => config?.onRowClick?.(row.original)}
					>
						{row.getVisibleCells().map((cell) => {
							const sticky = cell.column.columnDef.meta?.sticky;
							return (
								<TableCell
									key={cell.id}
									onClick={(e) => {
										if (
											cell.column.id === "select" ||
											cell.column.id === "actions" ||
											cell.column.id === "expander"
										) {
											e.stopPropagation();
										}
									}}
									className={cn(
										sticky &&
											"sticky z-10 bg-background/95 backdrop-blur-sm transition-colors",
										sticky &&
											"group-hover/table-row:bg-muted/50 group-data-[state=selected]/table-row:bg-muted",
										sticky === "left" && "left-0",
										sticky === "right" && "right-0",
									)}
								>
									{flexRender(cell.column.columnDef.cell, cell.getContext())}
								</TableCell>
							);
						})}
					</TableRow>
					{row.getIsExpanded() && config?.renderSubComponent && (
						<TableRow>
							<TableCell colSpan={row.getVisibleCells().length}>
								{config.renderSubComponent({ row })}
							</TableCell>
						</TableRow>
					)}
				</Fragment>
			))}
		</>
	);
}
