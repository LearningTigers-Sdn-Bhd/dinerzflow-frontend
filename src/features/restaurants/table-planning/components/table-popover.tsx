import { Info, Pencil, Trash2, User, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { useRestaurantPermissions } from "@/features/restaurants/hooks/use-restaurant-permissions";
import { cn } from "@/lib/utils";
import type { Table } from "@/server/api/table-planning/schema";
import { useTablePlanning } from "../context/table-planning-context";
import { useTablePlanningStore } from "../store";

type Permissions = ReturnType<typeof useRestaurantPermissions>;

interface TablePopoverProps {
	selectedTable: Table | undefined;
	permissions: Permissions;
}

// Clamp a floating popover so it never overflows the viewport.
function clampedPopoverStyle(
	coordX: number,
	coordY: number,
	popoverW: number,
	popoverH: number,
): React.CSSProperties {
	const vw = window.innerWidth;
	const vh = window.innerHeight;

	// Default: centred on X, above the touch/click point
	let left = coordX - popoverW / 2;
	let top = coordY - popoverH - 16; // 16px gap above the point

	// Clamp horizontally
	left = Math.max(8, Math.min(left, vw - popoverW - 8));

	// If it would clip the top, flip below the point instead
	if (top < 8) {
		top = coordY + 16;
	}

	// If it would clip the bottom after flipping, just pin to a safe position
	if (top + popoverH > vh - 8) {
		top = Math.max(8, vh - popoverH - 8);
	}

	return { left, top };
}

export function TablePopover({
	selectedTable,
	permissions,
}: TablePopoverProps) {
	const isEditMode = useTablePlanningStore((s) => s.isEditMode);
	const selectedTableId = useTablePlanningStore((s) => s.selectedTableId);
	const selectedTableCoords = useTablePlanningStore(
		(s) => s.selectedTableCoords,
	);

	const { handleEditTable, handleDeleteTable } = useTablePlanning();

	// Track whether we're on a small screen so we can swap to bottom-sheet.
	// Read once on open; we don't need to recompute on every resize.
	const [isMobile, setIsMobile] = useState(false);
	useEffect(() => {
		setIsMobile(window.innerWidth < 640);
	}, []);

	// For the desktop floating popover we need to know its rendered size so we
	// can clamp it. We measure once after mount — the popover has a fixed CSS
	// width and static content so the size doesn't change after first paint.
	// useLayoutEffect runs synchronously before the browser paints, preventing
	// a flash where the default 256×200 fallback is used for positioning.
	const popoverRef = useRef<HTMLDivElement>(null);
	const [popoverSize, setPopoverSize] = useState({ w: 256, h: 200 });
	useLayoutEffect(() => {
		if (popoverRef.current) {
			const { offsetWidth, offsetHeight } = popoverRef.current;
			if (offsetWidth > 0 && offsetHeight > 0) {
				setPopoverSize({ w: offsetWidth, h: offsetHeight });
			}
		}
	}, []);

	// Bottom sheet slide-in state
	const [sheetVisible, setSheetVisible] = useState(false);
	useEffect(() => {
		if (selectedTableId && !isEditMode && selectedTable) {
			// Slight delay so the CSS transition has a starting state to animate from
			const id = setTimeout(() => setSheetVisible(true), 10);
			return () => clearTimeout(id);
		}
		setSheetVisible(false);
	}, [selectedTableId, isEditMode, selectedTable]);

	if (
		isEditMode ||
		!selectedTableId ||
		!selectedTable ||
		!selectedTableCoords
	) {
		return null;
	}

	const closePopover = () => useTablePlanningStore.getState().selectTable(null);

	// ── Shared card content ───────────────────────────────────────────────────
	const cardContent = (
		<>
			<div className="mb-2 flex items-center justify-between">
				<h4 className="font-bold text-foreground text-lg">
					Table {selectedTable.table_number}
				</h4>
				<div className="flex items-center gap-2">
					<Badge
						variant={
							selectedTable.maintenance_status ? "destructive" : "outline"
						}
					>
						{selectedTable.maintenance_status ? "Maintenance" : "Active"}
					</Badge>
					{/* Close button always visible */}
					<Button
						variant="ghost"
						size="icon"
						className="h-7 w-7 shrink-0"
						onClick={closePopover}
						aria-label="Close"
					>
						<X className="size-4" />
					</Button>
				</div>
			</div>

			<div className="mb-4 space-y-2 text-muted-foreground text-sm">
				<div className="flex items-center gap-2">
					<User className="size-4" />
					<span>Capacity: {selectedTable.capacity} guests</span>
				</div>
				<div className="flex items-center gap-2">
					<Info className="size-4" />
					<span>Shape: {selectedTable.shape}</span>
				</div>
			</div>

			{permissions.canManageTables ? (
				<div className="flex items-center gap-2 border-t pt-3">
					<Button
						variant="outline"
						size="sm"
						className="h-9 flex-1"
						onClick={() => handleEditTable(selectedTable)}
					>
						<Pencil className="mr-2 size-3.5" />
						Edit
					</Button>
					<Button
						variant="destructive"
						size="sm"
						className="h-9 flex-1"
						onClick={() => handleDeleteTable(selectedTable)}
					>
						<Trash2 className="mr-2 size-3.5" />
						Delete
					</Button>
				</div>
			) : null}
		</>
	);

	// ── Mobile: bottom sheet ──────────────────────────────────────────────────
	if (isMobile) {
		return (
			<>
				{/* Backdrop */}
				<button
					type="button"
					className={cn(
						"fixed inset-0 z-40 h-full w-full cursor-default bg-black/30 transition-opacity duration-200",
						sheetVisible ? "opacity-100" : "opacity-0",
					)}
					onClick={closePopover}
					onKeyDown={(e) => e.key === "Escape" && closePopover()}
					aria-label="Close table details"
				/>

				{/* Sheet */}
				<div
					className={cn(
						"fixed right-0 bottom-0 left-0 z-50 rounded-t-2xl border-t bg-background shadow-2xl transition-transform duration-300 ease-out",
						sheetVisible ? "translate-y-0" : "translate-y-full",
					)}
				>
					{/* Drag handle */}
					<div className="flex justify-center pt-3 pb-1">
						<div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
					</div>

					<div className="px-4 pt-2 pb-8">{cardContent}</div>
				</div>
			</>
		);
	}

	// ── Desktop: viewport-clamped floating popover ────────────────────────────
	const floatStyle = clampedPopoverStyle(
		selectedTableCoords.x,
		selectedTableCoords.y,
		popoverSize.w,
		popoverSize.h,
	);

	return (
		<div
			ref={popoverRef}
			className="zoom-in-95 fixed z-50 w-64 animate-in rounded-lg border bg-background p-4 shadow-xl"
			style={floatStyle}
		>
			{cardContent}
			{/* Decorative arrow — only makes visual sense when anchored above */}
			{selectedTableCoords.y - popoverSize.h - 16 >= 8 && (
				<div className="mx-auto mt-1 -mb-1.5 h-3 w-3 rotate-45 border-r border-b bg-background shadow-sm" />
			)}
		</div>
	);
}
