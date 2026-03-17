import { ChevronLeft, Info, Plus, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useReservations } from "../../context/reservations-context";
import { ReservationCardVertical } from "./reservation-card-vertical";

export function SelectedTableSidebar() {
	const {
		openTableId,
		setOpenTableId,
		tables,
		reservationsByTable,
		onReserve,
		onWalkIn,
		permissions,
	} = useReservations();

	const table = tables.find((t) => t.id === openTableId);
	if (!table) return null;

	const tableReservations = reservationsByTable[table.id] ?? [];

	return (
		<div className="flex h-full flex-col">
			{/* Header */}
			<div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30 sticky top-0 z-10">
				<Button
					variant="ghost"
					size="icon"
					className="size-8 -ml-2"
					onClick={() => setOpenTableId(null)}
				>
					<ChevronLeft className="size-4" />
				</Button>
				<div className="flex-1 min-w-0">
					<h3 className="text-sm font-bold truncate">
						Table {table.table_number}
					</h3>
					<p className="text-[10px] text-muted-foreground uppercase font-semibold">
						{table.capacity} Seats • {table.shape}
					</p>
				</div>
				{table.maintenance_status ? (
					<Badge variant="destructive" className="h-5 text-[10px] uppercase">
						Maintenance
					</Badge>
				) : null}
			</div>

			{/* Actions */}
			<div className="p-4 grid grid-cols-2 gap-2 border-b bg-background">
				<Button
					size="sm"
					variant="outline"
					className="h-9 text-xs gap-1.5"
					disabled={
						!permissions.canCreateReservations || table.maintenance_status
					}
					onClick={() => onWalkIn(table.id)}
				>
					<UserPlus className="size-3.5" />
					Walk-in
				</Button>
				<Button
					size="sm"
					className="h-9 text-xs gap-1.5 bg-rose-600 hover:bg-rose-700 text-white"
					disabled={
						!permissions.canCreateReservations || table.maintenance_status
					}
					onClick={() => onReserve(table.id)}
				>
					<Plus className="size-3.5" />
					Reserve
				</Button>
			</div>

			{/* Reservations List */}
			<div className="flex-1 overflow-y-auto">
				<div className="p-4 space-y-4">
					<div className="flex items-center gap-2">
						<Info className="size-3.5 text-muted-foreground" />
						<span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
							Bookings for today
						</span>
					</div>

					{tableReservations.length === 0 ? (
						<div className="py-10 text-center border-2 border-dashed rounded-xl bg-muted/5">
							<p className="text-xs text-muted-foreground">
								No upcoming reservations for this table
							</p>
						</div>
					) : (
						<div className="space-y-3">
							{tableReservations.map((res) => (
								<ReservationCardVertical key={res.id} reservation={res} />
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
