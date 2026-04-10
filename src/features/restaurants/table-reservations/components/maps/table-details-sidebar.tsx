import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useReservations } from "../../context/reservations-context";
import { ReservationListByTime } from "./reservation-list-by-time";
import { SelectedTableSidebar } from "./selected-table-sidebar";

export function TableDetailsSidebar() {
	const { reservations, permissions, onReserve, openTableId } =
		useReservations();

	if (openTableId) {
		return <SelectedTableSidebar />;
	}

	const activeReservationsCount = reservations.filter(
		(r) => r.status !== "cleared" && r.status !== "cancelled",
	).length;

	return (
		<div className="flex h-full flex-col overflow-hidden">
			<div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-background px-4 py-3 shadow-sm">
				<div className="flex items-center gap-2">
					<span className="font-bold text-sm tracking-tight">Reservations</span>
					<span className="rounded-full bg-muted px-2 py-0.5 font-medium text-muted-foreground text-xs">
						{activeReservationsCount}
					</span>
				</div>
				{permissions.canCreateReservations ? (
					<Button
						size="sm"
						className="h-8 bg-rose-600 text-white shadow-sm hover:bg-rose-700"
						onClick={() => onReserve()}
					>
						<Plus className="mr-1 size-3.5" />
						Reserve
					</Button>
				) : null}
			</div>

			<ScrollArea className="h-0 flex-1">
				<ReservationListByTime />
			</ScrollArea>
		</div>
	);
}
