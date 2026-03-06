import { format } from "date-fns";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Table } from "@/server/api/table-planning/schema";
import type { Reservation } from "@/server/api/table-reservations/schema";

interface ReservationsGridProps {
	tables: Table[];
	reservations: Reservation[];
	openTableId: number | null;
	onOpenTableChange: (tableId: number | null) => void;
	canCreateReservations: boolean;
	canUpdateReservations: boolean;
	canCancelReservation: boolean;
	onReserve: (tableId?: number) => void;
	onWalkIn: (tableId?: number) => void;
	onSeat: (reservation: Reservation) => void;
	onClear: (reservation: Reservation) => void;
	onCancel: (reservation: Reservation) => void;
}

function tableStatusBadge(status?: string) {
	switch (status) {
		case "available":
			return <Badge className="bg-emerald-600 text-white">Available</Badge>;
		case "occupied":
			return <Badge variant="destructive">Occupied</Badge>;
		case "reserved":
			return <Badge className="bg-amber-500 text-black">Reserved</Badge>;
		default:
			return <Badge variant="outline">Maintenance</Badge>;
	}
}

export function ReservationsGrid({
	tables,
	reservations,
	openTableId,
	onOpenTableChange,
	canCreateReservations,
	canUpdateReservations,
	canCancelReservation,
	onReserve,
	onWalkIn,
	onSeat,
	onClear,
	onCancel,
}: ReservationsGridProps) {
	const primaryReservationByTableId = useMemo(() => {
		const sorted = [...reservations].sort(
			(a, b) =>
				new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
		);
		const map = new Map<number, Reservation>();
		for (const r of sorted) {
			for (const t of r.tables) {
				if (!map.has(t.id)) map.set(t.id, r);
			}
		}
		return map;
	}, [reservations]);

	if (tables.length === 0) {
		return (
			<div className="py-10 text-center text-muted-foreground">
				No tables in this section yet.
			</div>
		);
	}

	return (
		<>
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
				{tables.map((table) => {
					const linkedReservation =
						primaryReservationByTableId.get(table.id) ?? null;

					return (
						<Popover
							key={table.id}
							open={openTableId === table.id}
							onOpenChange={(open) => onOpenTableChange(open ? table.id : null)}
						>
							<PopoverTrigger
								render={
									<Button
										variant="outline"
										className="h-auto justify-between px-3 py-3"
									>
										<span className="font-semibold">{table.table_number}</span>
										<span
											className={cn(
												"size-2.5 rounded-full shrink-0",
												table.status === "available" && "bg-emerald-500",
												table.status === "occupied" && "bg-red-500",
												table.status === "reserved" && "bg-amber-500",
												(!table.status ||
													!["available", "occupied", "reserved"].includes(
														table.status,
													)) &&
													"bg-muted-foreground/30",
											)}
										/>
									</Button>
								}
							/>
							<PopoverContent className="w-72" align="start">
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<div className="font-semibold">
											Table {table.table_number} - {table.capacity} seats
										</div>
										{tableStatusBadge(table.status)}
									</div>

									{linkedReservation && (
										<div className="rounded-md border p-2 text-sm">
											<div className="font-medium">
												{linkedReservation.customer.name}
											</div>
											<div className="text-muted-foreground">
												{linkedReservation.party_size} pax -{" "}
												{format(
													new Date(linkedReservation.start_time),
													"h:mm a",
												)}
											</div>
										</div>
									)}

									<div className="grid grid-cols-2 gap-2">
										{table.status === "available" ? (
											<>
												<Button
													size="sm"
													variant="outline"
													onClick={() => onWalkIn(table.id)}
													disabled={!canCreateReservations}
												>
													Walk-in
												</Button>
												<Button
													size="sm"
													onClick={() => onReserve(table.id)}
													disabled={!canCreateReservations}
												>
													Reserve
												</Button>
											</>
										) : (
											<>
												<Button
													size="sm"
													onClick={() =>
														linkedReservation && onSeat(linkedReservation)
													}
													disabled={
														!linkedReservation || !canUpdateReservations
													}
												>
													Seat
												</Button>
												{table.status === "occupied" ? (
													<Button
														size="sm"
														variant="outline"
														onClick={() =>
															linkedReservation && onClear(linkedReservation)
														}
														disabled={
															!linkedReservation || !canUpdateReservations
														}
													>
														Clear
													</Button>
												) : (
													<Button
														size="sm"
														variant="destructive"
														onClick={() =>
															linkedReservation && onCancel(linkedReservation)
														}
														disabled={
															!linkedReservation || !canCancelReservation
														}
													>
														Cancel
													</Button>
												)}
											</>
										)}
									</div>
								</div>
							</PopoverContent>
						</Popover>
					);
				})}
			</div>

			<div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
				<div className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-full bg-emerald-500" />
					Available
				</div>
				<div className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-full bg-red-500" />
					Occupied
				</div>
				<div className="flex items-center gap-1.5">
					<span className="size-2.5 rounded-full bg-amber-500" />
					Reserved
				</div>
			</div>
		</>
	);
}
