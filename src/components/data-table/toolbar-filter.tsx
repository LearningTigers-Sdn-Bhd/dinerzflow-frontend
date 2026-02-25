import type { Column } from "@tanstack/react-table";
import { Check, PlusCircle } from "lucide-react";
import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DataTableToolbarFilterProps<TData, TValue> = {
	column?: Column<TData, TValue>;
	title?: string;
	variant?: "single" | "multiple";
	triggerClassName?: string;
	options: {
		label: string;
		value: string;
		icon?: React.ComponentType<{ className?: string }>;
	}[];
};

export function DataTableToolbarFilter<TData, TValue>({
	column,
	title,
	variant = "multiple",
	triggerClassName,
	options,
}: DataTableToolbarFilterProps<TData, TValue>) {
	const facets = column?.getFacetedUniqueValues();
	const filterValue = column?.getFilterValue();
	const selectedValues = new Set(
		Array.isArray(filterValue) ? filterValue : filterValue ? [filterValue] : [],
	);

	return (
		<Popover>
			<PopoverTrigger
				render={
					<Button
						variant="outline"
						size="sm"
						className={cn("h-8 border-dashed", triggerClassName)}
					>
						<span className="flex items-center gap-2 truncate">
							<PlusCircle className="size-4 shrink-0" />
							<span className="truncate">{title}</span>
						</span>
						{selectedValues?.size > 0 && (
							<>
								<span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
								<Badge
									variant="secondary"
									className="rounded-sm px-1 font-normal"
								>
									{selectedValues.size}
								</Badge>
								<div className="hidden space-x-1 xl:flex">
									{selectedValues.size > 2 ? (
										<Badge
											variant="secondary"
											className="rounded-sm px-1 font-normal"
										>
											{selectedValues.size} selected
										</Badge>
									) : (
										options
											.filter((option) => selectedValues.has(option.value))
											.map((option) => (
												<Badge
													variant="secondary"
													key={option.value}
													className="rounded-sm px-1 font-normal"
												>
													{option.label}
												</Badge>
											))
									)}
								</div>
							</>
						)}
					</Button>
				}
			/>
			<PopoverContent className="w-[200px] p-0" align="start">
				<Command>
					<CommandInput placeholder={title} />
					<CommandList>
						<CommandEmpty>No results found.</CommandEmpty>
						<CommandGroup>
							{options.map((option) => {
								const isSelected = selectedValues.has(option.value);
								return (
									<CommandItem
										key={option.value}
										onSelect={() => {
											if (variant === "single") {
												// In single mode, selecting the same item doesn't clear it (like a radio)
												// Unless you want it to be toggleable off. Usually radio behavior is better for "All/Active/Archived"
												column?.setFilterValue([option.value]);
												return;
											}

											if (isSelected) {
												selectedValues.delete(option.value);
											} else {
												selectedValues.add(option.value);
											}
											const filterValues = Array.from(selectedValues);
											column?.setFilterValue(
												filterValues.length ? filterValues : undefined,
											);
										}}
									>
										<div
											className={cn(
												"flex size-4 items-center justify-center rounded-sm border border-primary",
												isSelected
													? "bg-primary text-primary-foreground"
													: "opacity-50 [&_svg]:invisible",
											)}
										>
											<Check className={cn("h-4 w-4 text-background")} />
										</div>
										{option.icon && (
											<option.icon className="size-4 text-muted-foreground" />
										)}
										<span>{option.label}</span>
										{facets?.get(option.value) && (
											<span className="ms-auto flex h-4 w-4 items-center justify-center font-mono text-xs">
												{facets.get(option.value)}
											</span>
										)}
									</CommandItem>
								);
							})}
						</CommandGroup>
						{selectedValues.size > 0 && (
							<>
								<CommandSeparator />
								<CommandGroup>
									<CommandItem
										onSelect={() => column?.setFilterValue(undefined)}
										className="justify-center text-center"
									>
										Clear filters
									</CommandItem>
								</CommandGroup>
							</>
						)}
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
