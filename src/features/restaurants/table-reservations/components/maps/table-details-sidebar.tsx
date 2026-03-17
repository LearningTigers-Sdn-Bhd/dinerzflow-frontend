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
			<div className="flex items-center justify-between gap-2 px-4 py-3 border-b bg-background shadow-sm sticky top-0 z-10">
				<div className="flex items-center gap-2">
					<span className="text-sm font-bold tracking-tight">Reservations</span>
					<span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
						{activeReservationsCount}
					</span>
				</div>
				{permissions.canCreateReservations ? (
					<Button
						size="sm"
						className="h-8 bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
						onClick={() => onReserve()}
					>
						<Plus className="mr-1 size-3.5" />
						Reserve
					</Button>
				) : null}
			</div>

			<ScrollArea className="flex-1 h-0">
				<ReservationListByTime />
			</ScrollArea>
		</div>
	);
}
