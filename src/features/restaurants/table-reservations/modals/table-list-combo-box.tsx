"use client";

import { CheckIcon, ChevronsUpDownIcon, Sparkles, XIcon } from "lucide-react";
import { useId, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Table } from "@/server/api/table-planning/schema";

interface TableListComboBoxProps {
	availableTables: Table[];
	value: number[];
	onValueChange: (value: number[]) => void;
	errorMessages?: Array<string | undefined>;
	onAutoAssign?: () => void;
	isSuggesting?: boolean;
}

export function TableListComboBox({
	availableTables,
	value,
	onValueChange,
	errorMessages = [],
	onAutoAssign,
	isSuggesting = false,
}: TableListComboBoxProps) {
	const id = useId();
	const [open, setOpen] = useState(false);
	const [expanded, setExpanded] = useState(false);

	const selectedIds = value ?? [];
	const availableTableSet = new Set(availableTables.map((table) => table.id));

	// For tables currently selected but not in the "available" list (e.g. already booked in Edit mode)
	const selectedOnlyTables = selectedIds
		.filter((tableId) => !availableTableSet.has(tableId))
		.map((tableId) => ({
			id: tableId,
			table_number: String(tableId),
			capacity: 0,
		}));

	const tablesForList = [...selectedOnlyTables, ...availableTables];

	const toggleSelection = (tableId: number) => {
		onValueChange(
			selectedIds.includes(tableId)
				? selectedIds.filter((id) => id !== tableId)
				: [...selectedIds, tableId],
		);
	};

	const removeSelection = (tableId: number) => {
		onValueChange(selectedIds.filter((id) => id !== tableId));
	};

	const maxShownItems = 2;
	const visibleItems = expanded
		? selectedIds
		: selectedIds.slice(0, maxShownItems);
	const hiddenCount = selectedIds.length - visibleItems.length;

	const visibleErrors = errorMessages.filter((message): message is string =>
		Boolean(message),
	);

	return (
		<div className="w-full space-y-1">
			<div className="flex items-center justify-between">
				<Label htmlFor={id}>
					Tables <span className="text-destructive">*</span>
				</Label>
				{onAutoAssign && (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className="h-7 gap-1.5 px-2 font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700"
						onClick={onAutoAssign}
						disabled={isSuggesting}
					>
						<Sparkles className="size-3.5" />
						{isSuggesting ? "Finding..." : "Auto-Assign"}
					</Button>
				)}
			</div>

			<div className="w-full">
				<Popover open={open} onOpenChange={setOpen}>
					<PopoverTrigger
						nativeButton={false}
						render={
							<div
								id={id}
								role="combobox"
								aria-expanded={open}
								tabIndex={0}
								className={cn(
									"group/button inline-flex shrink-0 select-none items-center whitespace-nowrap rounded-lg border border-border bg-background bg-clip-padding font-medium text-sm outline-none transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
									"flex! h-auto min-h-9 w-full justify-between px-3 py-1.5 hover:bg-transparent",
								)}
							/>
						}
					>
						<div className="flex flex-1 flex-wrap items-center gap-1 pr-2.5 text-left">
							{selectedIds.length > 0 ? (
								<>
									{visibleItems.map((tableId) => {
										const table = tablesForList.find((t) => t.id === tableId);
										return (
											<Badge
												key={tableId}
												variant="secondary"
												className="rounded-sm pr-1 font-medium"
											>
												T{table?.table_number || tableId}
												<Button
													variant="ghost"
													size="icon"
													className="ml-1 size-4 hover:bg-transparent"
													onClick={(e) => {
														e.stopPropagation();
														removeSelection(tableId);
													}}
												>
													<XIcon className="size-3" />
													<span className="sr-only">Remove</span>
												</Button>
											</Badge>
										);
									})}
									{(hiddenCount > 0 || expanded) && (
										<Badge
											variant="outline"
											onClick={(e) => {
												e.stopPropagation();
												setExpanded((prev) => !prev);
											}}
											className="cursor-pointer rounded-sm hover:bg-accent"
										>
											{expanded ? "Show Less" : `+${hiddenCount} more`}
										</Badge>
									)}
								</>
							) : (
								<span className="text-muted-foreground">Select tables...</span>
							)}
						</div>
						<ChevronsUpDownIcon
							className="size-4 shrink-0 text-muted-foreground/80"
							aria-hidden="true"
						/>
					</PopoverTrigger>
					<PopoverContent className="w-(--anchor-width) p-0">
						<Command className="w-full">
							<CommandInput placeholder="Search tables..." className="w-full" />
							<CommandList className="w-full">
								<CommandEmpty>No tables found.</CommandEmpty>
								<CommandGroup>
									{tablesForList.map((table) => (
										<CommandItem
											key={table.id}
											value={String(table.id)}
											onSelect={() => toggleSelection(table.id)}
										>
											<div className="flex flex-1 items-center gap-2">
												<span className="truncate">
													Table T{table.table_number}
												</span>
												{table.capacity > 0 && (
													<span className="text-muted-foreground text-xs">
														({table.capacity} seats)
													</span>
												)}
											</div>
											{selectedIds.includes(table.id) && (
												<CheckIcon size={16} className="ml-auto" />
											)}
										</CommandItem>
									))}
								</CommandGroup>
							</CommandList>
						</Command>
					</PopoverContent>
				</Popover>
			</div>

			{visibleErrors.length > 0 && (
				<p className="text-destructive text-xs">{visibleErrors.join(", ")}</p>
			)}
		</div>
	);
}
