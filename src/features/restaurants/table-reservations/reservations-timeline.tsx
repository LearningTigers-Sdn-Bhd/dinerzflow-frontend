import { ScrollArea } from "@base-ui/react/scroll-area";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { Table } from "@/server/api/table-planning/schema";
import { CurrentTimeMarker } from "./components/timeline/current-time-marker";
import { ReservationBar } from "./components/timeline/reservation-bar";
import { TimeGridLines } from "./components/timeline/time-grid-lines";
import { useReservations } from "./context/reservations-context";
import {
	addMinutesToTime,
	generateTimeSlots,
	getTimeOffset,
} from "./lib/time-utils";

const SLOT_WIDTH = 60; // px per 15 mins
const ROW_HEIGHT = 64; // px
const HEADER_HEIGHT = 48; // px
const SIDEBAR_WIDTH = 80; // px

export function ReservationsTimeline() {
	const {
		tables,
		reservationsByTable,
		openReservationModal,
		shiftHours,
		restaurantTimezone,
	} = useReservations();

	// Extend the timeline range by 60 mins before/after the actual shift
	const displayStart = useMemo(
		() => addMinutesToTime(shiftHours.start, -60),
		[shiftHours.start],
	);
	const displayEnd = useMemo(
		() => addMinutesToTime(shiftHours.end, 60),
		[shiftHours.end],
	);

	// Generate 15-minute intervals for the time axis
	const timeSlots = useMemo(
		() => generateTimeSlots(displayStart, displayEnd),
		[displayStart, displayEnd],
	);

	const timelineWidth = timeSlots.length * SLOT_WIDTH;

	// Calculate offset for the shift boundaries (start/end)
	const shiftStartOffset = useMemo(
		() =>
			getTimeOffset(
				shiftHours.start,
				displayStart,
				SLOT_WIDTH,
				restaurantTimezone,
			),
		[shiftHours.start, displayStart, restaurantTimezone],
	);
	const shiftEndOffset = useMemo(
		() =>
			getTimeOffset(
				shiftHours.end,
				displayStart,
				SLOT_WIDTH,
				restaurantTimezone,
			),
		[shiftHours.end, displayStart, restaurantTimezone],
	);

	const handleSlotClick = (table: Table, time: string) => {
		openReservationModal({
			defaultStatus: "pending",
			preselectedTableId: table.id,
			time,
		});
	};

	return (
		<div className="relative h-150 w-full overflow-hidden rounded-xl border bg-background shadow-sm">
			<ScrollArea.Root className="h-full w-full">
				<ScrollArea.Viewport className="h-full w-full outline-none">
					<ScrollArea.Content className="relative flex flex-col min-w-max">
						{/* Header row (Sticky top) */}
						<div
							className="sticky top-0 z-30 flex bg-muted/50 backdrop-blur-sm border-b"
							style={{ height: HEADER_HEIGHT }}
						>
							{/* Corner: Empty or Table Label */}
							<div
								className="sticky left-0 z-40 flex items-center justify-center border-r bg-muted font-bold text-xs uppercase tracking-wider text-muted-foreground"
								style={{ width: SIDEBAR_WIDTH }}
							>
								Tables
							</div>

							{/* Time axis */}
							<div className="relative flex" style={{ width: timelineWidth }}>
								{timeSlots.map((time) => (
									<div
										key={time}
										className="flex flex-col items-center justify-center border-r text-[10px] font-medium text-muted-foreground flex-none"
										style={{ width: SLOT_WIDTH }}
									>
										{time}
									</div>
								))}
							</div>
						</div>

						{/* Grid Body */}
						<div className="relative flex flex-col">
							{tables.map((table) => {
								const tableReservations = reservationsByTable[table.id] ?? [];
								const isMaintenance = table.maintenance_status;

								return (
									<div
										key={table.id}
										className="group flex border-b transition-colors hover:bg-muted/10"
										style={{ height: ROW_HEIGHT }}
									>
										{/* Table Info (Sticky left) */}
										<div
											className="sticky left-0 z-30 flex flex-col justify-center border-r bg-background px-2 transition-colors group-hover:bg-muted flex-none"
											style={{ width: SIDEBAR_WIDTH, minWidth: SIDEBAR_WIDTH }}
										>
											<span
												className={cn(
													"font-bold text-xs",
													isMaintenance && "text-destructive",
												)}
											>
												T-{table.table_number}
											</span>
											{isMaintenance ? (
												<span className="text-[7px] font-black uppercase text-destructive tracking-tighter leading-none">
													MAINTENANCE
												</span>
											) : (
												<span className="text-[9px] text-muted-foreground uppercase leading-none">
													{table.capacity}p
												</span>
											)}
										</div>

										{/* Row Content: Grid Lines + Bars */}
										<div
											className="relative h-full overflow-hidden"
											style={{ width: timelineWidth }}
										>
											{/* Vertical Grid Lines Layer (Flex) */}
											<TimeGridLines
												table={table}
												timeSlots={timeSlots}
												onSlotClick={handleSlotClick}
												slotWidth={SLOT_WIDTH}
												isMaintenance={isMaintenance}
											/>

											{/* Reservation Bars Layer (Absolute) */}
											{tableReservations.map((res) => (
												<ReservationBar
													key={res.id}
													reservation={res}
													shiftStart={displayStart}
													slotWidth={SLOT_WIDTH}
												/>
											))}
										</div>
									</div>
								);
							})}

							{/* Continuous Vertical Markers Overlay (Rendered LAST to be on top) */}
							<div
								className="absolute inset-y-0 pointer-events-none"
								style={{
									left: SIDEBAR_WIDTH,
									width: timelineWidth,
									zIndex: 50,
								}}
							>
								{/* Shift Start Divider */}
								<div
									className="absolute top-0 bottom-0"
									style={{ left: `${shiftStartOffset}px` }}
								>
									{/* The Line */}
									<div
										className="absolute inset-y-0"
										style={{
											width: "3px",
											backgroundColor: "#e11d48",
											boxShadow: "0 0 15px rgba(225, 29, 72, 0.5)",
										}}
									/>

									{/* The Label (Unified Rotated Flag) */}
									<div className="sticky" style={{ top: HEADER_HEIGHT + 10 }}>
										<div
											className="bg-rose-600 text-white text-[8px] font-black px-2.5 py-1.5 rounded-r-md shadow-xl whitespace-nowrap origin-top-left rotate-90 flex items-center gap-2 w-fit"
											style={{ marginLeft: "3px" }}
										>
											<div className="size-1.5 bg-white rounded-full animate-pulse shrink-0" />
											<span>SHIFT START • {shiftHours.start}</span>
										</div>
									</div>
								</div>

								{/* Shift End Divider */}
								<div
									className="absolute top-0 bottom-0"
									style={{ left: `${shiftEndOffset}px` }}
								>
									{/* The Line */}
									<div
										className="absolute inset-y-0"
										style={{
											width: "3px",
											backgroundColor: "#e11d48",
											boxShadow: "0 0 15px rgba(225, 29, 72, 0.5)",
										}}
									/>

									{/* The Label (Unified Rotated Flag) */}
									<div className="sticky" style={{ top: HEADER_HEIGHT + 10 }}>
										<div
											className="bg-rose-700 text-white text-[8px] font-black px-2.5 py-1.5 rounded-r-md shadow-xl whitespace-nowrap origin-top-left rotate-90 flex items-center gap-2 w-fit"
											style={{ marginLeft: "3px" }}
										>
											<div className="size-1.5 bg-white/60 rounded-full shrink-0" />
											<span>SHIFT END • {shiftHours.end}</span>
										</div>
									</div>
								</div>

								{/* Single Current Time Marker */}
								<CurrentTimeMarker
									shiftStart={displayStart}
									displayEnd={displayEnd}
									slotWidth={SLOT_WIDTH}
									timezone={restaurantTimezone}
								/>
							</div>
						</div>
					</ScrollArea.Content>
				</ScrollArea.Viewport>

				{/* Scrollbars */}
				<ScrollArea.Scrollbar
					orientation="horizontal"
					className="flex h-2.5 touch-none select-none border-t bg-muted/20 p-px transition-colors hover:bg-muted/50"
				>
					<ScrollArea.Thumb className="relative flex-1 rounded-full bg-muted-foreground/30 transition-colors hover:bg-muted-foreground/50" />
				</ScrollArea.Scrollbar>
				<ScrollArea.Scrollbar
					orientation="vertical"
					className="flex w-2.5 touch-none select-none border-l bg-muted/20 p-px transition-colors hover:bg-muted/50"
				>
					<ScrollArea.Thumb className="relative flex-1 rounded-full bg-muted-foreground/30 transition-colors hover:bg-muted-foreground/50" />
				</ScrollArea.Scrollbar>
			</ScrollArea.Root>
		</div>
	);
}
