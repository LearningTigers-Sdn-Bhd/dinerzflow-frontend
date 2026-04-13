import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDataTableContext } from "./context";

function toColumnLabel(id: string) {
	return id
		.replace(/_/g, " ")
		.split(" ")
		.filter(Boolean)
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

export function DataTableToolbarViewOptions() {
	const { table } = useDataTableContext();

	return (
		<DropdownMenu modal={false}>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						size="sm"
						className="ms-auto hidden h-8 md:flex"
					>
						<Settings2 className="size-4" />
						View
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="w-[150px]">
				<DropdownMenuGroup>
					<DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
					<DropdownMenuSeparator />
					{table
						.getAllColumns()
						.filter(
							(column) =>
								typeof column.accessorFn !== "undefined" && column.getCanHide(),
						)
						.map((column) => {
							const metaTitle = (column.columnDef.meta as { title?: string })
								?.title;
							const label =
								metaTitle ??
								(typeof column.columnDef.header === "string"
									? column.columnDef.header
									: toColumnLabel(column.id));

							return (
								<DropdownMenuCheckboxItem
									key={column.id}
									className="capitalize"
									checked={column.getIsVisible()}
									onCheckedChange={(value) => column.toggleVisibility(!!value)}
								>
									{label}
								</DropdownMenuCheckboxItem>
							);
						})}
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
