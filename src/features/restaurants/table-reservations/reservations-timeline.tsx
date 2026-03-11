import { ScrollArea } from "@base-ui/react/scroll-area";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import type { Table } from "@/server/api/table-planning/schema";
import type { Reservation } from "@/server/api/table-reservations/schema";
import { useReservations } from "./context/reservations-context";
import {
	generateTimeSlots,
	getReservationWidth,
	getTimeOffset,
} from "./lib/time-utils";

const SLOT_WIDTH = 100; // px per 15 mins
const ROW_HEIGHT = 64; // px
const HEADER_HEIGHT = 48; // px
const SIDEBAR_WIDTH = 120; // px

interface ReservationBarProps {
	reservation: Reservation;
	shiftStart: string;
	onBarClick: (res: Reservation) => void;
}

function ReservationBar({
	reservation,
	shiftStart,
	onBarClick,
}: ReservationBarProps) {
	const width = getReservationWidth(
		reservation.start_time,
		reservation.end_time,
		SLOT_WIDTH,
	);
	const offset = getTimeOffset(reservation.start_time, shiftStart, SLOT_WIDTH);

	const isSeated = reservation.status === "seated";
	const isPending =
		reservation.status === "pending" || reservation.status === "confirmed";
	const isMoved = reservation.status === "moved";

	return (
		<button
			type="button"
			onClick={(e) => {
				e.stopPropagation();
				onBarClick(reservation);
			}}
			className={cn(
				"absolute top-2 bottom-2 rounded-md border px-2 py-1 text-left text-[10px] font-medium transition-all hover:ring-2 hover:ring-primary/50 cursor-pointer z-20",
				isSeated &&
					"bg-red-500/15 border-red-500 text-red-700 dark:text-red-400",
				isPending &&
					"bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-400",
				isMoved &&
					"bg-blue-500/15 border-blue-500 text-blue-700 dark:text-blue-400",
			)}
			style={{
				left: offset,
				width: width - 4, // 2px gap on each side
			}}
		>
			<div className="truncate font-bold">{reservation.customer.name}</div>
			<div className="truncate opacity-80">{reservation.party_size}p</div>
		</button>
	);
}

export function ReservationsTimeline() {
	const {
		tables,
		reservationsByTable,
		openReservationModal,
		onSearchChange,
		shiftHours,
	} = useReservations();

	// Generate 15-minute intervals for the time axis
	const timeSlots = useMemo(
		() => generateTimeSlots(shiftHours.start, shiftHours.end),
		[shiftHours],
	);

	const timelineWidth = timeSlots.length * SLOT_WIDTH;

	const handleSlotClick = (table: Table, time: string) => {
		openReservationModal({
			defaultStatus: "pending",
			preselectedTableId: table.id,
			time,
		});
	};

	const handleReservationClick = (_res: Reservation) => {
		// For now, we'll use the side drawer to show reservation logs/details
		// We could also open a specific edit modal if needed
		onSearchChange({ drawer: "open" });
	};

	return (
		<div className="relative h-[600px] w-full overflow-hidden rounded-xl border bg-background shadow-sm">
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
										className="flex flex-col items-center justify-center border-r text-[10px] font-medium text-muted-foreground"
										style={{ width: SLOT_WIDTH }}
									>
										{time}
									</div>
								))}
							</div>
						</div>

						{/* Grid Body */}
						<div className="flex flex-col">
							{tables.map((table) => {
								const tableReservations = reservationsByTable[table.id] ?? [];

								return (
									<div
										key={table.id}
										className="group flex border-b transition-colors hover:bg-muted/10"
										style={{ height: ROW_HEIGHT }}
									>
										{/* Table Info (Sticky left) */}
										<div
											className="sticky left-0 z-20 flex flex-col justify-center border-r bg-background px-4 transition-colors group-hover:bg-muted/50"
											style={{ width: SIDEBAR_WIDTH }}
										>
											<span className="font-bold text-sm">
												T-{table.table_number}
											</span>
											<span className="text-[10px] text-muted-foreground uppercase">
												{table.capacity} seats
											</span>
										</div>

										{/* Row Content: Grid Lines + Bars */}
										<div
											className="relative flex h-full"
											style={{ width: timelineWidth }}
										>
											{/* Vertical Grid Lines / Clickable Slots */}
											{timeSlots.map((time) => (
												<button
													type="button"
													key={time}
													onClick={() => handleSlotClick(table, time)}
													className="h-full border-r border-muted/30 hover:bg-primary/5 transition-colors cursor-crosshair"
													style={{ width: SLOT_WIDTH }}
													aria-label={`Book Table ${table.table_number} at ${time}`}
												/>
											))}

											{/* Reservation Bars */}
											{tableReservations.map((res) => (
												<ReservationBar
													key={res.id}
													reservation={res}
													shiftStart={shiftHours.start}
													onBarClick={handleReservationClick}
												/>
											))}

											{/* Current Time Marker */}
											<div
												className="absolute top-0 bottom-0 z-10 w-px bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)] pointer-events-none"
												style={{
													left: getTimeOffset(
														new Date(),
														shiftHours.start,
														SLOT_WIDTH,
													),
												}}
											/>
										</div>
									</div>
								);
							})}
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
