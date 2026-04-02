import {
	CalendarAdd02Icon,
	Cancel01Icon,
	Chair01Icon,
	CheckmarkCircle01Icon,
	CleanIcon,
	Edit02Icon,
	MoreHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Reservation } from "@/server/api/table-reservations/schema";
import { useReservations } from "../../context/reservations-context";
import { getReservationWidth, getTimeOffset } from "../../lib/time-utils";

interface ReservationBarProps {
	reservation: Reservation;
	shiftStart: string;
	slotWidth: number;
}

export function ReservationBar({
	reservation,
	shiftStart,
	slotWidth,
}: ReservationBarProps) {
	const {
		openEditReservationModal,
		openExtendDurationModal,
		updateReservationStatus,
		handleCancelReservation,
		restaurantTimezone,
	} = useReservations();

	const width = getReservationWidth(
		reservation.start_time,
		reservation.end_time,
		slotWidth,
		restaurantTimezone,
	);
	const offset = getTimeOffset(
		reservation.start_time,
		shiftStart,
		slotWidth,
		restaurantTimezone,
	);

	const isSeated = reservation.status === "seated";
	const isPending =
		reservation.status === "pending" || reservation.status === "confirmed";
	const isMoved = reservation.status === "moved";

	const canConfirm = reservation.status === "pending";
	const canSeat =
		reservation.status === "pending" || reservation.status === "confirmed";
	const canClear = reservation.status === "seated";

	return (
		<div
			className={cn(
				"group absolute top-2 bottom-2 rounded-md border px-1 py-1 text-left text-[10px] font-medium shadow-sm z-20",
				isSeated &&
					"bg-red-500/15 border-red-500 text-red-700 dark:text-red-400",
				isPending &&
					"bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-400",
				isMoved &&
					"bg-blue-500/15 border-blue-500 text-blue-700 dark:text-blue-400",
			)}
			style={{
				left: `${offset}px`,
				width: `${width - 4}px`,
			}}
		>
			<div className="truncate font-bold pr-4">{reservation.customer.name}</div>
			<div className="truncate opacity-80">{reservation.party_size}p</div>

			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="absolute right-0.5 top-1/2 -translate-y-1/2 h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
							onClick={(e) => e.stopPropagation()}
						>
							<HugeiconsIcon icon={MoreHorizontalIcon} className="h-3 w-3" />
						</Button>
					}
				/>
				<DropdownMenuContent align="end" className="w-48">
					<DropdownMenuGroup>
						<DropdownMenuLabel>Reservation</DropdownMenuLabel>
						<DropdownMenuItem
							onClick={(e) => {
								e.stopPropagation();
								openEditReservationModal(reservation);
							}}
						>
							<HugeiconsIcon icon={Edit02Icon} strokeWidth={2} />
							Edit
						</DropdownMenuItem>

						{isSeated ? (
							<DropdownMenuItem
								onClick={(e) => {
									e.stopPropagation();
									openExtendDurationModal(reservation);
								}}
							>
								<HugeiconsIcon icon={CalendarAdd02Icon} strokeWidth={2} />
								Extend Stay
							</DropdownMenuItem>
						) : null}
					</DropdownMenuGroup>

					<DropdownMenuSeparator />

					<DropdownMenuGroup>
						<DropdownMenuLabel>Actions</DropdownMenuLabel>

						{canConfirm ? (
							<DropdownMenuItem
								onClick={(e) => {
									e.stopPropagation();
									updateReservationStatus(reservation, "confirmed");
								}}
							>
								<HugeiconsIcon icon={CheckmarkCircle01Icon} strokeWidth={2} />
								Confirm
							</DropdownMenuItem>
						) : null}

						{canSeat ? (
							<DropdownMenuItem
								onClick={(e) => {
									e.stopPropagation();
									updateReservationStatus(reservation, "seated");
								}}
							>
								<HugeiconsIcon icon={Chair01Icon} strokeWidth={2} />
								Seat
							</DropdownMenuItem>
						) : null}

						{canClear ? (
							<DropdownMenuItem
								onClick={(e) => {
									e.stopPropagation();
									updateReservationStatus(reservation, "cleared");
								}}
							>
								<HugeiconsIcon icon={CleanIcon} strokeWidth={2} />
								Clear
							</DropdownMenuItem>
						) : null}

						{!isSeated ? (
							<DropdownMenuItem
								variant="destructive"
								onClick={(e) => {
									e.stopPropagation();
									handleCancelReservation(reservation);
								}}
							>
								<HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
								Cancel
							</DropdownMenuItem>
						) : null}
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
