import { useMemo } from "react";
import type { Reservation } from "@/server/api/table-reservations/schema";
import { useReservations } from "../../context/reservations-context";
import { extractTime, generateTimeSlots } from "../../lib/time-utils";
import { ReservationCardVertical } from "./reservation-card-vertical";

export function ReservationListByTime() {
	const { reservations, shiftHours } = useReservations();

	const timeSlots = useMemo(
		() => generateTimeSlots(shiftHours.start, shiftHours.end),
		[shiftHours],
	);

	const grouped = useMemo(() => {
		const map: Record<string, Reservation[]> = {};
		for (const slot of timeSlots) map[slot] = [];
		for (const res of reservations) {
			if (res.status === "cleared" || res.status === "cancelled") continue;
			const slot = extractTime(res.start_time);
			if (map[slot]) map[slot].push(res);
		}
		return map;
	}, [reservations, timeSlots]);

	return (
		<div className="space-y-1">
			{timeSlots.map((slot) => {
				const slotReservations = grouped[slot] ?? [];
				return (
					<div key={slot}>
						<div className="px-4 pt-3 pb-1">
							<span className="text-xs font-bold text-foreground">{slot}</span>
							<div className="mt-1 border-t" />
						</div>
						<div className="px-4 pb-2 space-y-2">
							{slotReservations.length === 0 ? (
								<p className="text-xs text-muted-foreground py-1">
									No Reservations
								</p>
							) : (
								slotReservations.map((res) => (
									<ReservationCardVertical key={res.id} reservation={res} />
								))
							)}
						</div>
					</div>
				);
			})}
		</div>
	);
}
