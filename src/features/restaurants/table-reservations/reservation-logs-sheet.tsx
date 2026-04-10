import { ScrollArea } from "@/components/ui/scroll-area";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import { formatToLocal, localToUtcIso } from "@/lib/datetime";
import { ReservationCardVertical } from "./components/maps/reservation-card-vertical";
import { useReservations } from "./context/reservations-context";

/**
 * Isolated Logs Sheet
 * Displays all reservations for the current date, shift, and section.
 * Provides quick access to seating, clearing, and editing from a list view.
 */
export function ReservationLogsSheet() {
	const {
		reservations,
		isDrawerOpen,
		setIsDrawerOpen,
		search,
		restaurantTimezone,
	} = useReservations();
	const displayDate =
		localToUtcIso(`${search.date}T00:00:00`, restaurantTimezone) ??
		`${search.date}T00:00:00Z`;

	return (
		<Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
			<SheetContent
				side="right"
				className="flex w-full flex-col gap-0 p-0 sm:max-w-md"
			>
				<SheetHeader className="shrink-0 border-b p-6">
					<div className="flex items-center justify-between">
						<SheetTitle className="font-bold text-xl">
							Reservation Logs
						</SheetTitle>
						<span className="rounded-full bg-muted px-2 py-1 font-bold text-muted-foreground text-xs">
							{reservations.length} total
						</span>
					</div>
					<SheetDescription className="font-semibold text-xs uppercase tracking-wider">
						{formatToLocal(displayDate, restaurantTimezone, "dd MMM yyyy")} •{" "}
						{search.shift}
					</SheetDescription>
				</SheetHeader>

				<ScrollArea className="flex-1">
					<div className="space-y-4 p-4">
						{reservations.length === 0 ? (
							<div className="flex flex-col items-center justify-center space-y-2 py-20 text-center">
								<div className="flex size-12 items-center justify-center rounded-full bg-muted">
									<span className="text-2xl">📋</span>
								</div>
								<p className="font-medium text-muted-foreground text-sm">
									No reservations found
								</p>
								<p className="max-w-[200px] text-muted-foreground/60 text-xs">
									Try changing the shift or date to see more activity.
								</p>
							</div>
						) : (
							<div className="grid gap-3">
								{reservations.map((res) => (
									<ReservationCardVertical key={res.id} reservation={res} />
								))}
							</div>
						)}
					</div>
				</ScrollArea>

				<div className="shrink-0 border-t bg-muted/5 p-4">
					<p className="text-center font-bold text-[10px] text-muted-foreground uppercase tracking-widest">
						End of logs
					</p>
				</div>
			</SheetContent>
		</Sheet>
	);
}
