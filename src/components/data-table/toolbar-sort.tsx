import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useDataTableContext } from "./context";

type DataTableToolbarSortProps = {
	triggerClassName?: string;
};

export function DataTableToolbarSort({
	triggerClassName,
}: DataTableToolbarSortProps = {}) {
	const { table, config } = useDataTableContext();
	const sorting = table.getState().sorting[0];

	if (!config?.sorts || config.sorts.length === 0) return null;

	const SortIcon = sorting
		? sorting.desc
			? ArrowDown
			: ArrowUp
		: ChevronsUpDown;

	const selectedSortColumnId = sorting?.id ?? config.sorts[0]?.columnId;
	const currentSortLabel =
		config.sorts.find((sort) => sort.columnId === sorting?.id)?.label ?? "None";

	const setSortDirection = (desc: boolean) => {
		if (!selectedSortColumnId) return;
		table.setSorting([{ id: selectedSortColumnId, desc }]);
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						size="sm"
						className={cn("h-8 md:hidden", triggerClassName)}
					>
						<span className="truncate">Sort By: {currentSortLabel}</span>
						<SortIcon className="ml-2 h-4 w-4 shrink-0" />
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="w-[240px] p-1">
				<DropdownMenuGroup>
					<DropdownMenuLabel>Sort by</DropdownMenuLabel>
					<DropdownMenuSeparator />
					{config.sorts.map((sort) => {
						const isActive = selectedSortColumnId === sort.columnId;
						return (
							<DropdownMenuItem
								key={sort.columnId}
								onClick={() => {
									table.setSorting([
										{
											id: sort.columnId,
											desc: sorting?.desc ?? false,
										},
									]);
								}}
								className={cn("my-0.5", isActive && "bg-accent font-medium")}
							>
								<span className="flex-1">{sort.label}</span>
								{isActive && <SortIcon className="h-4 w-4" />}
							</DropdownMenuItem>
						);
					})}
				</DropdownMenuGroup>

				<DropdownMenuSeparator />

				<DropdownMenuGroup>
					<DropdownMenuLabel>Sort order</DropdownMenuLabel>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						onClick={() => setSortDirection(false)}
						className={cn(
							"my-0.5",
							sorting && !sorting.desc && "bg-accent font-medium",
						)}
					>
						<span className="flex-1">Ascending</span>
						<ArrowUp className="h-4 w-4" />
					</DropdownMenuItem>
					<DropdownMenuItem
						onClick={() => setSortDirection(true)}
						className={cn("my-0.5", sorting?.desc && "bg-accent font-medium")}
					>
						<span className="flex-1">Descending</span>
						<ArrowDown className="h-4 w-4" />
					</DropdownMenuItem>
					<DropdownMenuItem
						onClick={() => table.setSorting([])}
						className={cn("my-0.5", !sorting && "bg-accent font-medium")}
					>
						Clear sorting
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
