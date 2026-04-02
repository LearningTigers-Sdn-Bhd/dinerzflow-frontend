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
				className="w-full sm:max-w-md flex flex-col p-0 gap-0"
			>
				<SheetHeader className="p-6 border-b shrink-0">
					<div className="flex items-center justify-between">
						<SheetTitle className="text-xl font-bold">
							Reservation Logs
						</SheetTitle>
						<span className="text-xs font-bold bg-muted px-2 py-1 rounded-full text-muted-foreground">
							{reservations.length} total
						</span>
					</div>
					<SheetDescription className="text-xs uppercase tracking-wider font-semibold">
						{formatToLocal(displayDate, restaurantTimezone, "dd MMM yyyy")} •{" "}
						{search.shift}
					</SheetDescription>
				</SheetHeader>

				<ScrollArea className="flex-1">
					<div className="p-4 space-y-4">
						{reservations.length === 0 ? (
							<div className="flex flex-col items-center justify-center py-20 text-center space-y-2">
								<div className="size-12 rounded-full bg-muted flex items-center justify-center">
									<span className="text-2xl">📋</span>
								</div>
								<p className="text-sm font-medium text-muted-foreground">
									No reservations found
								</p>
								<p className="text-xs text-muted-foreground/60 max-w-[200px]">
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

				<div className="p-4 border-t bg-muted/5 shrink-0">
					<p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest font-bold">
						End of logs
					</p>
				</div>
			</SheetContent>
		</Sheet>
	);
}
