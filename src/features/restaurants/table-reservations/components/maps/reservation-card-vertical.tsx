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
				<Badge className="h-5 bg-emerald-600 px-1.5 text-[10px] text-white capitalize">
					{status}
				</Badge>
			);
		case "seated":
			return (
				<Badge className="h-5 px-1.5 text-[10px] capitalize">{status}</Badge>
			);
		case "cleared":
			return (
				<Badge
					variant="secondary"
					className="h-5 px-1.5 text-[10px] capitalize"
				>
					{status}
				</Badge>
			);
		case "cancelled":
			return (
				<Badge
					variant="destructive"
					className="h-5 px-1.5 text-[10px] capitalize"
				>
					{status}
				</Badge>
			);
		default:
			return (
				<Badge variant="outline" className="h-5 px-1.5 text-[10px] capitalize">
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
		<div className="space-y-2 rounded-lg border bg-card p-3 text-sm shadow-sm">
			<div className="flex items-center justify-between gap-2">
				<div className="truncate font-bold text-foreground">
					{reservation.customer.name}
				</div>
				{reservationStatusBadge(reservation.status)}
			</div>

			<div className="flex items-center justify-between text-muted-foreground text-xs">
				<div className="font-medium">
					{formatToLocal(reservation.start_time, restaurantTimezone, "HH:mm")} -{" "}
					{formatToLocal(reservation.end_time, restaurantTimezone, "HH:mm")}
				</div>
				<div className="flex items-center gap-1.5">
					<span className="rounded bg-muted px-1.5 py-0.5 font-semibold text-[10px] text-foreground">
						Table: {reservation.tables.map((t) => t.table_number).join(", ")}
					</span>
					<span>{reservation.party_size} pax</span>
				</div>
			</div>

			{reservation.notes ? (
				<div className="mt-1 border-t pt-2 text-[11px] text-muted-foreground italic">
					{reservation.notes}
				</div>
			) : null}

			{!isTerminal ? (
				<div className="flex flex-wrap items-center gap-1.5 pt-1">
					{permissions.canUpdateReservations ? (
						<>
							{!isSeated ? (
								<Button
									size="sm"
									variant="outline"
									className="h-7 flex-1 px-2.5 text-xs"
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
										className="h-7 flex-1 px-2.5 text-xs"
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
										className="h-7 flex-1 border-rose-200 px-2.5 text-rose-600 text-xs hover:bg-rose-50"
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
								className="h-7 px-2.5 text-xs"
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
							className="h-7 px-2.5 text-destructive text-xs hover:bg-destructive/10 hover:text-destructive"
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
