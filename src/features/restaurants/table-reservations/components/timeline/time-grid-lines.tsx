import { memo } from "react";
import type { Table } from "@/server/api/table-planning/schema";

interface TimeGridLinesProps {
	table: Table;
	timeSlots: string[];
	onSlotClick: (table: Table, time: string) => void;
	slotWidth: number;
}

export const TimeGridLines = memo(
	({ table, timeSlots, onSlotClick, slotWidth }: TimeGridLinesProps) => (
		<div className="absolute inset-0 flex">
			{timeSlots.map((time) => (
				<button
					type="button"
					key={time}
					onClick={() => onSlotClick(table, time)}
					className="h-full border-r border-muted/30 hover:bg-primary/5 transition-colors cursor-crosshair flex-none"
					style={{ width: slotWidth }}
					aria-label={`Book Table ${table.table_number} at ${time}`}
				/>
			))}
		</div>
	),
);

TimeGridLines.displayName = "TimeGridLines";
