import type { Table } from "@tanstack/react-table";
import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useDataTableContext } from "./context";
import { DataTableToolbarFilter } from "./toolbar-filter";
import { DataTableToolbarSort } from "./toolbar-sort";
import { DataTableToolbarViewOptions } from "./toolbar-view-options";

type ToolbarFilter = {
	columnId: string;
	title: string;
	variant?: "single" | "multiple";
	options: {
		label: string;
		value: string;
		icon?: React.ComponentType<{ className?: string }>;
	}[];
};

function ToolbarSearchInput({
	table,
	searchKey,
	searchPlaceholder,
	debounceMs = 0,
}: {
	table: Table<unknown>;
	searchKey?: string;
	searchPlaceholder: string;
	debounceMs?: number;
}) {
	const urlValue = searchKey
		? ((table.getColumn(searchKey)?.getFilterValue() as string) ?? "")
		: (table.getState().globalFilter ?? "");

	const [localValue, setLocalValue] = useState(urlValue);

	const prevUrlValueRef = useRef(urlValue);
	useEffect(() => {
		if (urlValue !== prevUrlValueRef.current) {
			prevUrlValueRef.current = urlValue;
			setLocalValue(urlValue);
		}
	}, [urlValue]);

	const debounceTimerRef = useRef<number | null>(null);
	useEffect(() => {
		return () => {
			if (debounceTimerRef.current !== null) {
				window.clearTimeout(debounceTimerRef.current);
			}
		};
	}, []);

	const handleChange = (value: string) => {
		setLocalValue(value);

		if (debounceTimerRef.current !== null) {
			window.clearTimeout(debounceTimerRef.current);
		}

		const commit = () => {
			prevUrlValueRef.current = value;
			if (searchKey) {
				table.getColumn(searchKey)?.setFilterValue(value || undefined);
			} else {
				table.setGlobalFilter(value || undefined);
			}
			debounceTimerRef.current = null;
		};

		if (debounceMs > 0) {
			debounceTimerRef.current = window.setTimeout(commit, debounceMs);
		} else {
			commit();
		}
	};

	return (
		<Input
			placeholder={searchPlaceholder}
			value={localValue}
			onChange={(event) => handleChange(event.target.value)}
			className="h-8 w-full"
		/>
	);
}

function ToolbarFilters({
	table,
	filters,
	triggerClassName,
	mobileControlCount,
}: {
	table: Table<unknown>;
	filters: ToolbarFilter[];
	triggerClassName?: string;
	mobileControlCount?: number;
}) {
	return (
		<>
			{filters.map((filter, index) => {
				const column = table.getColumn(filter.columnId);
				if (!column) return null;

				const isLastOddItem =
					typeof mobileControlCount === "number" &&
					mobileControlCount % 2 === 1 &&
					index === mobileControlCount - 1;

				const content = (
					<DataTableToolbarFilter
						column={column}
						title={filter.title}
						variant={filter.variant}
						triggerClassName={triggerClassName}
						options={filter.options}
					/>
				);

				if (typeof mobileControlCount !== "number") {
					return <div key={filter.columnId}>{content}</div>;
				}

				return (
					<div
						key={filter.columnId}
						className={cn(isLastOddItem && "col-span-2")}
					>
						{content}
					</div>
				);
			})}
		</>
	);
}

function ToolbarResetButton({
	table,
	label,
	className,
	variant = "outline",
}: {
	table: Table<unknown>;
	label: string;
	className: string;
	variant?: "outline" | "ghost";
}) {
	return (
		<Button
			variant={variant}
			onClick={() => {
				table.resetColumnFilters();
				table.setGlobalFilter("");
				table.setSorting([]);
			}}
			className={className}
		>
			{label}
			<X className="ms-2 h-4 w-4" />
		</Button>
	);
}

export function DataTableToolbar() {
	const { table, config } = useDataTableContext();
	const [showMoreFilter, setShowMoreFilter] = useState(false);
	const mobileFiltersPanelId = useId();

	const fallbackIsFiltered =
		table.getState().columnFilters.length > 0 || table.getState().globalFilter;
	const isFiltered = config?.isFiltered
		? config.isFiltered(table)
		: fallbackIsFiltered;

	const filters = (config?.filters ?? []) as ToolbarFilter[];
	const hasSort = Boolean(config?.sorts && config.sorts.length > 0);
	const mobileControlCount = filters.length + (hasSort ? 1 : 0);

	const searchKey = config?.search?.columnId;
	const searchPlaceholder = config?.search?.placeholder ?? "Filter...";
	const searchDebounceMs = config?.search?.debounceMs ?? 0;

	return (
		<div className="flex flex-col gap-2">
			<ToolbarSearchInput
				table={table}
				searchKey={searchKey}
				searchPlaceholder={searchPlaceholder}
				debounceMs={searchDebounceMs}
			/>

			<div className="md:hidden">
				<Button
					variant="outline"
					size="sm"
					className="h-8 w-full"
					onClick={() => setShowMoreFilter((prev) => !prev)}
					aria-expanded={showMoreFilter}
					aria-controls={mobileFiltersPanelId}
				>
					{showMoreFilter ? "Hide Filters" : "More Filters"}
				</Button>

				{showMoreFilter && mobileControlCount > 0 && (
					<section
						id={mobileFiltersPanelId}
						aria-label="Table filters"
						className="mt-2 rounded-lg border border-border bg-card p-1"
					>
						<div className="grid grid-cols-2 gap-2">
							<ToolbarFilters
								table={table}
								filters={filters}
								triggerClassName="w-full justify-between"
								mobileControlCount={mobileControlCount}
							/>

							{hasSort && (
								<div
									className={cn(mobileControlCount % 2 === 1 && "col-span-2")}
								>
									<DataTableToolbarSort triggerClassName="w-full justify-between" />
								</div>
							)}
						</div>

						{isFiltered && (
							<ToolbarResetButton
								table={table}
								label="Clear filters"
								className="mt-2 h-8 w-full"
							/>
						)}
					</section>
				)}
			</div>

			<div className="hidden items-center justify-between gap-2 md:flex">
				<div className="flex flex-wrap gap-2">
					<ToolbarFilters table={table} filters={filters} />
				</div>

				<div className="flex items-center gap-2">
					{isFiltered && (
						<ToolbarResetButton
							table={table}
							label="Reset"
							variant="ghost"
							className="h-8 px-2 lg:px-3"
						/>
					)}
					<DataTableToolbarViewOptions />
				</div>
			</div>
		</div>
	);
}
