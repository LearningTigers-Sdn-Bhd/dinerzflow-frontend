import { format } from "date-fns";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import type { Reservation } from "@/server/api/table-reservations/schema";

interface ReservationsBookingsPanelProps {
	reservations: Reservation[];
	shift: "lunch" | "dinner";
}

function reservationStatusBadge(status: string) {
	switch (status) {
		case "confirmed":
			return (
				<Badge className="bg-emerald-600 text-white capitalize">{status}</Badge>
			);
		case "seated":
			return <Badge className="capitalize">{status}</Badge>;
		case "cleared":
			return (
				<Badge variant="secondary" className="capitalize">
					{status}
				</Badge>
			);
		case "cancelled":
			return (
				<Badge variant="destructive" className="capitalize">
					{status}
				</Badge>
			);
		default:
			return (
				<Badge variant="outline" className="capitalize">
					{status}
				</Badge>
			);
	}
}

export function ReservationsBookingsPanel({
	reservations,
	shift,
}: ReservationsBookingsPanelProps) {
	const shiftLabel = shift === "lunch" ? "Lunch" : "Dinner";

	const sortedReservations = useMemo(
		() =>
			[...reservations].sort(
				(a, b) =>
					new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
			),
		[reservations],
	);

	return (
		<div className="rounded-lg border bg-background p-4">
			<div className="mb-3 flex items-center justify-between">
				<h3 className="font-semibold">{shiftLabel} Bookings</h3>
				<Badge variant="outline">{reservations.length}</Badge>
			</div>

			{reservations.length === 0 ? (
				<p className="text-sm text-muted-foreground">
					No bookings for this date and shift.
				</p>
			) : (
				<div className="space-y-2">
					{sortedReservations.map((reservation) => (
						<div key={reservation.id} className="rounded-md border p-3 text-sm">
							<div className="flex items-center justify-between">
								<div className="font-medium">
									{format(new Date(reservation.start_time), "HH:mm")} -{" "}
									{reservation.customer.name}
								</div>
								{reservationStatusBadge(reservation.status)}
							</div>
							<div className="text-muted-foreground">
								{reservation.party_size} pax -{" "}
								{reservation.tables
									.map((table) => table.table_number)
									.join(", ") || "--"}
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
