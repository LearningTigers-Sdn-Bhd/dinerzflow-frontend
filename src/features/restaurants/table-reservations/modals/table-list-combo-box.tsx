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
		<div className="space-y-1 w-full">
			<div className="flex items-center justify-between">
				<Label htmlFor={id}>
					Tables <span className="text-destructive">*</span>
				</Label>
				{onAutoAssign && (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						className="h-7 px-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5 font-medium"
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
						render={
							<Button
								id={id}
								variant="outline"
								role="combobox"
								aria-expanded={open}
								className="h-auto min-h-9 w-full flex! justify-between hover:bg-transparent px-3 py-1.5"
							/>
						}
					>
						<div className="flex flex-wrap items-center gap-1 pr-2.5 flex-1 text-left">
							{selectedIds.length > 0 ? (
								<>
									{visibleItems.map((tableId) => {
										const table = tablesForList.find((t) => t.id === tableId);
										return (
											<Badge
												key={tableId}
												variant="secondary"
												className="rounded-sm font-medium pr-1"
											>
												T{table?.table_number || tableId}
												<Button
													variant="ghost"
													size="icon"
													className="size-4 ml-1 hover:bg-transparent"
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
											className="rounded-sm cursor-pointer hover:bg-accent"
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
							className="text-muted-foreground/80 shrink-0 size-4"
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
											<div className="flex items-center gap-2 flex-1">
												<span className="truncate">
													Table T{table.table_number}
												</span>
												{table.capacity > 0 && (
													<span className="text-xs text-muted-foreground">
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
				<p className="text-xs text-destructive">{visibleErrors.join(", ")}</p>
			)}
		</div>
	);
}
