import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { ChevronsUpDown, Sparkles } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
	Combobox,
	ComboboxChip,
	ComboboxChips,
	ComboboxContent,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxSeparator,
} from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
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
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const toNumberArray = (nextValue: unknown): number[] => {
		if (!Array.isArray(nextValue)) return [];

		return nextValue
			.map((item) => {
				if (typeof item === "number") return item;
				if (typeof item === "string") {
					const parsed = Number(item);
					return Number.isFinite(parsed) ? parsed : null;
				}
				return null;
			})
			.filter((item): item is number => item !== null);
	};
	const selectedIds = value ?? [];
	const selectedCount = selectedIds.length;
	const selectedTableSet = new Set(selectedIds);
	const availableTableSet = new Set(availableTables.map((table) => table.id));
	const selectedOnlyTables = selectedIds
		.filter((id) => !availableTableSet.has(id))
		.map((id) => ({ id, table_number: id, capacity: 0 }));
	const tablesForList = [...selectedOnlyTables, ...availableTables];
	const visibleErrors = errorMessages.filter((message): message is string =>
		Boolean(message),
	);

	return (
		<div className="space-y-1">
			<div className="flex items-center justify-between">
				<Label>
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
			<Combobox
				multiple
				value={selectedIds}
				onValueChange={(nextValue) => onValueChange(toNumberArray(nextValue))}
			>
				<ComboboxPrimitive.Trigger
					ref={triggerRef}
					render={
						<Button
							type="button"
							variant="outline"
							className="w-full justify-between px-3 font-normal"
						/>
					}
				>
					{selectedCount > 0 ? (
						<span>
							{selectedCount} {selectedCount === 1 ? "table" : "tables"}{" "}
							selected
						</span>
					) : (
						<span className="text-muted-foreground">Select tables...</span>
					)}
					<ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
				</ComboboxPrimitive.Trigger>

				<div className="mt-1 min-h-8">
					{selectedCount > 0 && (
						<ComboboxChips className="border-dashed">
							{selectedIds.map((tableId) => {
								const table = availableTables.find(
									(item) => item.id === tableId,
								);
								return (
									<ComboboxChip key={tableId}>
										{table ? `T${table.table_number}` : String(tableId)}
									</ComboboxChip>
								);
							})}
						</ComboboxChips>
					)}
				</div>

				<ComboboxContent anchor={triggerRef} className="p-1">
					<ComboboxInput
						placeholder="Search tables..."
						showTrigger={false}
						className="m-1 rounded-sm border shadow-none"
					/>
					<ComboboxSeparator className="mt-1.5" />
					<ComboboxList className="pt-1">
						{tablesForList.length === 0 ? (
							<div className="p-2 text-center text-muted-foreground text-sm">
								No available tables
							</div>
						) : (
							tablesForList.map((table) => (
								<ComboboxItem key={table.id} value={table.id} className="py-2">
									<div className="flex items-center gap-2">
										<span>
											Table T{table.table_number}
											{table.capacity > 0 ? ` - ${table.capacity} seats` : ""}
										</span>
										{selectedTableSet.has(table.id) &&
											!availableTableSet.has(table.id) && (
												<span className="text-muted-foreground text-xs">
													selected
												</span>
											)}
									</div>
								</ComboboxItem>
							))
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
			{visibleErrors.length > 0 && (
				<p className="text-xs text-destructive">{visibleErrors.join(", ")}</p>
			)}
		</div>
	);
}
