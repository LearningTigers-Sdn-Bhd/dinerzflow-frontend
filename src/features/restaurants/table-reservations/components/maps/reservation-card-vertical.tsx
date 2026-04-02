import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatToLocal } from "@/lib/datetime";
import type { Reservation } from "@/server/api/table-reservations/schema";
import { useReservations } from "../../context/reservations-context";

interface ReservationCardVerticalProps {
	reservation: Reservation;
}

function reservationStatusBadge(status: string) {
	switch (status) {
		case "confirmed":
			return (
				<Badge className="bg-emerald-600 text-white capitalize text-[10px] h-5 px-1.5">
					{status}
				</Badge>
			);
		case "seated":
			return (
				<Badge className="capitalize text-[10px] h-5 px-1.5">{status}</Badge>
			);
		case "cleared":
			return (
				<Badge
					variant="secondary"
					className="capitalize text-[10px] h-5 px-1.5"
				>
					{status}
				</Badge>
			);
		case "cancelled":
			return (
				<Badge
					variant="destructive"
					className="capitalize text-[10px] h-5 px-1.5"
				>
					{status}
				</Badge>
			);
		default:
			return (
				<Badge variant="outline" className="capitalize text-[10px] h-5 px-1.5">
					{status}
				</Badge>
			);
	}
}

export function ReservationCardVertical({
	reservation,
}: ReservationCardVerticalProps) {
	const {
		permissions,
		updateReservationStatus,
		handleCancelReservation,
		openEditReservationModal,
		openExtendDurationModal,
		restaurantTimezone,
	} = useReservations();

	const [isPending, setIsPending] = useState(false);

	const isSeated = reservation.status === "seated";
	const isCancelled = reservation.status === "cancelled";
	const isCleared = reservation.status === "cleared";
	const isTerminal = isCancelled || isCleared;

	const handleAction = async (action: () => Promise<void>) => {
		setIsPending(true);
		try {
			await action();
		} finally {
			setIsPending(false);
		}
	};

	return (
		<div className="rounded-lg border bg-card p-3 text-sm space-y-2 shadow-sm">
			<div className="flex items-center justify-between gap-2">
				<div className="font-bold truncate text-foreground">
					{reservation.customer.name}
				</div>
				{reservationStatusBadge(reservation.status)}
			</div>

			<div className="flex items-center justify-between text-xs text-muted-foreground">
				<div className="font-medium">
					{formatToLocal(reservation.start_time, restaurantTimezone, "HH:mm")} -{" "}
					{formatToLocal(reservation.end_time, restaurantTimezone, "HH:mm")}
				</div>
				<div className="flex items-center gap-1.5">
					<span className="font-semibold text-foreground bg-muted px-1.5 py-0.5 rounded text-[10px]">
						Table: {reservation.tables.map((t) => t.table_number).join(", ")}
					</span>
					<span>{reservation.party_size} pax</span>
				</div>
			</div>

			{reservation.notes ? (
				<div className="text-[11px] text-muted-foreground italic border-t pt-2 mt-1">
					{reservation.notes}
				</div>
			) : null}

			{!isTerminal ? (
				<div className="flex items-center gap-1.5 pt-1 flex-wrap">
					{permissions.canUpdateReservations ? (
						<>
							{!isSeated ? (
								<Button
									size="sm"
									variant="outline"
									className="h-7 text-xs px-2.5 flex-1"
									disabled={isPending}
									onClick={() =>
										handleAction(() =>
											updateReservationStatus(reservation, "seated"),
										)
									}
								>
									Seat
								</Button>
							) : null}
							{isSeated ? (
								<>
									<Button
										size="sm"
										variant="outline"
										className="h-7 text-xs px-2.5 flex-1"
										disabled={isPending}
										onClick={() =>
											handleAction(() =>
												updateReservationStatus(reservation, "cleared"),
											)
										}
									>
										Clear
									</Button>
									<Button
										size="sm"
										variant="outline"
										className="h-7 text-xs px-2.5 flex-1 border-rose-200 hover:bg-rose-50 text-rose-600"
										disabled={isPending}
										onClick={() => openExtendDurationModal(reservation)}
									>
										Extend
									</Button>
								</>
							) : null}
							<Button
								size="sm"
								variant="ghost"
								className="h-7 text-xs px-2.5"
								disabled={isPending}
								onClick={() => openEditReservationModal(reservation)}
							>
								Edit
							</Button>
						</>
					) : null}
					{permissions.canCancelReservation && !isSeated ? (
						<Button
							size="sm"
							variant="ghost"
							className="h-7 text-xs px-2.5 text-destructive hover:text-destructive hover:bg-destructive/10"
							disabled={isPending}
							onClick={() =>
								handleAction(() => handleCancelReservation(reservation))
							}
						>
							Cancel
						</Button>
					) : null}
				</div>
			) : null}
		</div>
	);
}
