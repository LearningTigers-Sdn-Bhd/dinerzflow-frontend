import { format } from "date-fns";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import type { Reservation } from "@/server/api/table-reservations/schema";

interface ReservationsBookingsPanelProps {
	reservations: Reservation[];
	shift: "breakfast" | "lunch" | "dinner";
	isOpen: boolean;
	onClose: () => void;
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
	isOpen,
	onClose,
}: ReservationsBookingsPanelProps) {
	const shiftLabel =
		shift.charAt(0).toUpperCase() + shift.slice(1).toLowerCase();

	const sortedReservations = useMemo(
		() =>
			[...reservations].sort(
				(a, b) =>
					new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
			),
		[reservations],
	);

	return (
		<Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
			<SheetContent
				side="right"
				showCloseButton
				className="w-full sm:max-w-md flex flex-col gap-0 p-0"
			>
				<SheetHeader className="px-4 py-4 border-b">
					<div className="flex items-center justify-between pr-8">
						<SheetTitle>{shiftLabel} Bookings</SheetTitle>
						<Badge variant="outline">{reservations.length}</Badge>
					</div>
				</SheetHeader>

				<div className="flex-1 overflow-y-auto p-4">
					{reservations.length === 0 ? (
						<p className="text-sm text-muted-foreground py-6 text-center">
							No bookings for this date and shift.
						</p>
					) : (
						<div className="space-y-2">
							{sortedReservations.map((reservation) => (
								<div
									key={reservation.id}
									className="rounded-md border p-3 text-sm"
								>
									<div className="flex items-center justify-between">
										<div className="font-medium">
											{format(new Date(reservation.start_time), "HH:mm")} -{" "}
											{reservation.customer.name}
										</div>
										{reservationStatusBadge(reservation.status)}
									</div>
									<div className="text-muted-foreground mt-0.5">
										{reservation.party_size} pax -{" "}
										{reservation.tables
											.map((table) => table.table_number)
											.join(", ") || "--"}
									</div>
									{reservation.notes && (
										<div className="text-muted-foreground text-xs mt-1 italic truncate">
											{reservation.notes}
										</div>
									)}
								</div>
							))}
						</div>
					)}
				</div>
			</SheetContent>
		</Sheet>
	);
}
