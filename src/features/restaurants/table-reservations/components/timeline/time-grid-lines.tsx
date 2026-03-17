import { memo } from "react";
import { cn } from "@/lib/utils";
import type { Table } from "@/server/api/table-planning/schema";

interface TimeGridLinesProps {
	table: Table;
	timeSlots: string[];
	onSlotClick: (table: Table, time: string) => void;
	slotWidth: number;
	isMaintenance?: boolean;
}

export const TimeGridLines = memo(
	({
		table,
		timeSlots,
		onSlotClick,
		slotWidth,
		isMaintenance,
	}: TimeGridLinesProps) => (
		<div className="absolute inset-0 flex">
			{timeSlots.map((time) => (
				<button
					type="button"
					key={time}
					onClick={() => !isMaintenance && onSlotClick(table, time)}
					disabled={isMaintenance}
					className={cn(
						"h-full border-r border-muted/30 transition-colors flex-none",
						isMaintenance
							? "bg-red-400/80 cursor-not-allowed"
							: "hover:bg-primary/5 cursor-crosshair",
					)}
					style={{ width: slotWidth }}
					aria-label={
						isMaintenance
							? `Table ${table.table_number} is under maintenance`
							: `Book Table ${table.table_number} at ${time}`
					}
				/>
			))}
		</div>
	),
);

TimeGridLines.displayName = "TimeGridLines";
