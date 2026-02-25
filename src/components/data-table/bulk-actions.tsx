import { X } from "lucide-react";
import {
	type KeyboardEvent,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useDataTableContext } from "./context";

type DataTableBulkActionsProps = {
	children?: ReactNode;
};

/**
 * A modular toolbar for displaying bulk actions when table rows are selected.
 * Uses DataTableContext for shared table state.
 */
export function DataTableBulkActions({ children }: DataTableBulkActionsProps) {
	const { table, config, entityName = "item" } = useDataTableContext();
	const selectedRows = table.getFilteredSelectedRowModel().rows;
	const selectedCount = selectedRows.length;
	const selectedItems = selectedRows.map((row) => row.original);
	const selectedIds = selectedRows.map((row) => row.id);
	const actionContext = {
		table,
		selectedRows,
		selectedItems,
		selectedIds,
	};
	const visibleConfigActions = (config?.bulkActions ?? []).filter(
		(action) => !action.when || action.when(actionContext),
	);
	const toolbarRef = useRef<HTMLDivElement>(null);
	const [announcement, setAnnouncement] = useState("");

	// Announce selection changes to screen readers
	useEffect(() => {
		if (selectedCount > 0) {
			const message = `${selectedCount} ${entityName}${selectedCount > 1 ? "s" : ""} selected. Bulk actions toolbar is available.`;

			// Use queueMicrotask to defer state update and avoid cascading renders
			queueMicrotask(() => {
				setAnnouncement(message);
			});

			// Clear announcement after a delay
			const timer = setTimeout(() => setAnnouncement(""), 3000);
			return () => clearTimeout(timer);
		}
	}, [selectedCount, entityName]);

	const handleClearSelection = () => {
		table.resetRowSelection();
	};

	const handleKeyDown = (event: KeyboardEvent) => {
		const buttons = toolbarRef.current?.querySelectorAll("button");
		if (!buttons) return;

		const currentIndex = Array.from(buttons).indexOf(
			document.activeElement as HTMLButtonElement,
		);

		switch (event.key) {
			case "ArrowRight": {
				event.preventDefault();
				const nextIndex = (currentIndex + 1) % buttons.length;
				buttons[nextIndex]?.focus();
				break;
			}
			case "ArrowLeft": {
				event.preventDefault();
				const prevIndex =
					currentIndex === 0 ? buttons.length - 1 : currentIndex - 1;
				buttons[prevIndex]?.focus();
				break;
			}
			case "Home":
				event.preventDefault();
				buttons[0]?.focus();
				break;
			case "End":
				event.preventDefault();
				buttons[buttons.length - 1]?.focus();
				break;
			case "Escape": {
				// Check if the Escape key came from a dropdown trigger or content
				const target = event.target as HTMLElement;
				const activeElement = document.activeElement as HTMLElement;

				const isFromDropdown =
					target?.getAttribute("data-slot")?.includes("dropdown") ||
					activeElement?.getAttribute("data-slot")?.includes("dropdown");

				if (isFromDropdown) {
					// Escape was meant for the dropdown - don't clear selection
					return;
				}

				// Escape was meant for the toolbar - clear selection
				event.preventDefault();
				handleClearSelection();
				break;
			}
		}
	};

	if (selectedCount === 0) {
		return null;
	}

	return (
		<>
			{/* Live region for screen reader announcements */}
			<output aria-live="polite" aria-atomic="true" className="sr-only">
				{announcement}
			</output>

			<div
				ref={toolbarRef}
				role="toolbar"
				aria-label={`Bulk actions for ${selectedCount} selected ${entityName}${selectedCount > 1 ? "s" : ""}`}
				aria-describedby="bulk-actions-description"
				tabIndex={-1}
				onKeyDown={handleKeyDown}
				className={cn(
					"fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl",
					"transition-all delay-100 duration-300 ease-out hover:scale-105",
					"focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
				)}
			>
				<div
					className={cn(
						"p-2 shadow-xl",
						"rounded-xl border",
						"bg-background/95 backdrop-blur-lg supports-backdrop-filter:bg-background/60",
						"flex items-center gap-x-2",
					)}
				>
					<Tooltip>
						<TooltipTrigger
							render={
								<Button
									variant="outline"
									size="icon"
									onClick={handleClearSelection}
									className="size-6 rounded-full"
									aria-label="Clear selection"
									title="Clear selection (Escape)"
								>
									<X />
									<span className="sr-only">Clear selection</span>
								</Button>
							}
						/>
						<TooltipContent>
							<p>Clear selection (Escape)</p>
						</TooltipContent>
					</Tooltip>

					<Separator
						className="h-5"
						orientation="vertical"
						aria-hidden="true"
					/>

					<div
						className="flex items-center gap-x-1 text-sm"
						id="bulk-actions-description"
					>
						<Badge
							variant="default"
							className="min-w-8 rounded-lg"
							aria-label={`${selectedCount} selected`}
						>
							{selectedCount}
						</Badge>{" "}
						<span className="hidden sm:inline">
							{entityName}
							{selectedCount > 1 ? "s" : ""}
						</span>{" "}
						selected
					</div>

					<Separator
						className="h-5"
						orientation="vertical"
						aria-hidden="true"
					/>

					{visibleConfigActions.map((action) => (
						<Button
							key={action.id}
							variant={action.variant ?? "outline"}
							size="sm"
							className={cn("h-8", action.className)}
							onClick={() => {
								void action.onClick(actionContext);
							}}
						>
							{action.label}
						</Button>
					))}
					{children}
				</div>
			</div>
		</>
	);
}
