import { format } from "date-fns";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { useModal } from "@/hooks/use-modal";
import { cn } from "@/lib/utils";
import type { Section, Table } from "@/server/api/table-planning/schema";
import type { Reservation } from "@/server/api/table-reservations/schema";
import { ReservationsFloorMap } from "./reservations-floor-map";

interface ReservationsGridProps {
	view: "grid" | "map";
	activeSection?: Section;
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

interface TablePopoverCardProps {
	table: Table;
	linkedReservation: Reservation | null;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	canCreateReservations: boolean;
	canUpdateReservations: boolean;
	canCancelReservation: boolean;
	onReserve: (tableId?: number) => void;
	onWalkIn: (tableId?: number) => void;
	onSeat: (reservation: Reservation) => void;
	onClear: (reservation: Reservation) => void;
	onCancel: (reservation: Reservation) => void;
}

function TablePopoverCard({
	table,
	linkedReservation,
	isOpen,
	onOpenChange,
	canCreateReservations,
	canUpdateReservations,
	canCancelReservation,
	onReserve,
	onWalkIn,
	onSeat,
	onClear,
	onCancel,
}: TablePopoverCardProps) {
	const { open } = useModal();

	function handleSeat() {
		if (!linkedReservation) return;
		const reservation = linkedReservation;
		onOpenChange(false);
		open({
			title: "Seat guests",
			description: `Mark Table ${table.table_number} as occupied for ${reservation.customer.name}?`,
			size: "sm",
			Content: ConfirmModal,
			payload: {
				confirmLabel: "Seat",
				onConfirm: () => onSeat(reservation),
			},
		});
	}

	function handleClear() {
		if (!linkedReservation) return;
		const reservation = linkedReservation;
		onOpenChange(false);
		open({
			title: "Clear table",
			description: `Mark Table ${table.table_number} as cleared for ${reservation.customer.name}?`,
			size: "sm",
			Content: ConfirmModal,
			payload: {
				confirmLabel: "Clear",
				onConfirm: () => onClear(reservation),
			},
		});
	}

	function handleCancel() {
		if (!linkedReservation) return;
		const reservation = linkedReservation;
		onOpenChange(false);
		open({
			title: "Cancel reservation",
			description: `Cancel the reservation for ${reservation.customer.name}? This cannot be undone.`,
			size: "sm",
			Content: ConfirmModal,
			payload: {
				confirmLabel: "Cancel reservation",
				variant: "destructive",
				onConfirm: () => onCancel(reservation),
			},
		});
	}

	return (
		<Popover open={isOpen} onOpenChange={(open) => onOpenChange(open)}>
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
								{format(new Date(linkedReservation.start_time), "h:mm a")}
							</div>
						</div>
					)}

					<div className="grid grid-cols-2 gap-2">
						{table.status === "available" ? (
							<>
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={() => onWalkIn(table.id)}
									disabled={!canCreateReservations}
								>
									Walk-in
								</Button>
								<Button
									type="button"
									size="sm"
									onClick={() => onReserve(table.id)}
									disabled={!canCreateReservations}
								>
									Reserve
								</Button>
							</>
						) : table.status === "occupied" ? (
							<Button
								type="button"
								size="sm"
								variant="outline"
								className="col-span-2"
								onClick={handleClear}
								disabled={!linkedReservation || !canUpdateReservations}
							>
								Clear
							</Button>
						) : (
							<>
								<Button
									type="button"
									size="sm"
									onClick={handleSeat}
									disabled={!linkedReservation || !canUpdateReservations}
								>
									Seat
								</Button>
								<Button
									type="button"
									size="sm"
									variant="destructive"
									onClick={handleCancel}
									disabled={!linkedReservation || !canCancelReservation}
								>
									Cancel
								</Button>
							</>
						)}
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}

// ---- Map-view floating card (portal-based, no base-ui Popover) ----

interface MapTableCardProps {
	table: Table;
	linkedReservation: Reservation | null;
	screenX: number;
	screenY: number;
	onClose: () => void;
	canCreateReservations: boolean;
	canUpdateReservations: boolean;
	canCancelReservation: boolean;
	onReserve: (tableId?: number) => void;
	onWalkIn: (tableId?: number) => void;
	onSeat: (reservation: Reservation) => void;
	onClear: (reservation: Reservation) => void;
	onCancel: (reservation: Reservation) => void;
}

function MapTableCard({
	table,
	linkedReservation,
	screenX,
	screenY,
	onClose,
	canCreateReservations,
	canUpdateReservations,
	canCancelReservation,
	onReserve,
	onWalkIn,
	onSeat,
	onClear,
	onCancel,
}: MapTableCardProps) {
	const { open } = useModal();
	const cardRef = useRef<HTMLDivElement>(null);

	// Adjust position so the card stays within the viewport
	const CARD_WIDTH = 288; // w-72 = 18rem = 288px
	const CARD_HEIGHT = 200; // approximate
	const OFFSET = 12;

	const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
	const vh = typeof window !== "undefined" ? window.innerHeight : 800;

	let left = screenX + OFFSET;
	let top = screenY + OFFSET;

	if (left + CARD_WIDTH > vw - 8) left = screenX - CARD_WIDTH - OFFSET;
	if (top + CARD_HEIGHT > vh - 8) top = screenY - CARD_HEIGHT - OFFSET;

	// Close on outside click
	useEffect(() => {
		function handlePointerDown(e: PointerEvent) {
			if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
				onClose();
			}
		}
		document.addEventListener("pointerdown", handlePointerDown, {
			capture: true,
		});
		return () =>
			document.removeEventListener("pointerdown", handlePointerDown, {
				capture: true,
			});
	}, [onClose]);

	// Close on Escape
	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === "Escape") onClose();
		}
		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [onClose]);

	function handleSeat() {
		if (!linkedReservation) return;
		const reservation = linkedReservation;
		onClose();
		open({
			title: "Seat guests",
			description: `Mark Table ${table.table_number} as occupied for ${reservation.customer.name}?`,
			size: "sm",
			Content: ConfirmModal,
			payload: {
				confirmLabel: "Seat",
				onConfirm: () => onSeat(reservation),
			},
		});
	}

	function handleClear() {
		if (!linkedReservation) return;
		const reservation = linkedReservation;
		onClose();
		open({
			title: "Clear table",
			description: `Mark Table ${table.table_number} as cleared for ${reservation.customer.name}?`,
			size: "sm",
			Content: ConfirmModal,
			payload: {
				confirmLabel: "Clear",
				onConfirm: () => onClear(reservation),
			},
		});
	}

	function handleCancel() {
		if (!linkedReservation) return;
		const reservation = linkedReservation;
		onClose();
		open({
			title: "Cancel reservation",
			description: `Cancel the reservation for ${reservation.customer.name}? This cannot be undone.`,
			size: "sm",
			Content: ConfirmModal,
			payload: {
				confirmLabel: "Cancel reservation",
				variant: "destructive",
				onConfirm: () => onCancel(reservation),
			},
		});
	}

	const card = (
		<div
			ref={cardRef}
			className="fixed z-50 w-72 rounded-lg border bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 p-2.5 animate-in fade-in-0 zoom-in-95"
			style={{ left, top }}
		>
			<div className="space-y-3">
				<div className="flex items-center justify-between">
					<div className="font-semibold">
						Table {table.table_number} - {table.capacity} seats
					</div>
					<div className="flex items-center gap-1.5">
						{tableStatusBadge(table.status)}
						<button
							type="button"
							onClick={onClose}
							className="ml-1 rounded p-0.5 text-muted-foreground hover:text-foreground transition-colors"
							aria-label="Close"
						>
							<X className="size-3.5" />
						</button>
					</div>
				</div>

				{linkedReservation && (
					<div className="rounded-md border p-2 text-sm">
						<div className="font-medium">{linkedReservation.customer.name}</div>
						<div className="text-muted-foreground">
							{linkedReservation.party_size} pax -{" "}
							{format(new Date(linkedReservation.start_time), "h:mm a")}
						</div>
					</div>
				)}

				<div className="grid grid-cols-2 gap-2">
					{table.status === "available" ? (
						<>
							<Button
								type="button"
								size="sm"
								variant="outline"
								onClick={() => {
									onClose();
									onWalkIn(table.id);
								}}
								disabled={!canCreateReservations}
							>
								Walk-in
							</Button>
							<Button
								type="button"
								size="sm"
								onClick={() => {
									onClose();
									onReserve(table.id);
								}}
								disabled={!canCreateReservations}
							>
								Reserve
							</Button>
						</>
					) : table.status === "occupied" ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="col-span-2"
							onClick={handleClear}
							disabled={!linkedReservation || !canUpdateReservations}
						>
							Clear
						</Button>
					) : (
						<>
							<Button
								type="button"
								size="sm"
								onClick={handleSeat}
								disabled={!linkedReservation || !canUpdateReservations}
							>
								Seat
							</Button>
							<Button
								type="button"
								size="sm"
								variant="destructive"
								onClick={handleCancel}
								disabled={!linkedReservation || !canCancelReservation}
							>
								Cancel
							</Button>
						</>
					)}
				</div>
			</div>
		</div>
	);

	if (typeof document === "undefined") return null;
	return createPortal(card, document.body);
}

// ---- Main grid component ----

export function ReservationsGrid({
	view,
	activeSection,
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
	// For map view: track screen coordinates of the last clicked table
	const [mapAnchor, setMapAnchor] = useState<{
		tableId: number;
		x: number;
		y: number;
	} | null>(null);

	const primaryReservationByTableId = useMemo(() => {
		const active = reservations.filter(
			(r) => r.status !== "cancelled" && r.status !== "cleared",
		);
		const sorted = [...active].sort(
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

	const sharedActionProps = {
		canCreateReservations,
		canUpdateReservations,
		canCancelReservation,
		onReserve,
		onWalkIn,
		onSeat,
		onClear,
		onCancel,
	};

	// Floor map view — portal-based positioned card, no anchor hack
	if (view === "map" && activeSection) {
		const activeTable = mapAnchor
			? (tables.find((t) => t.id === mapAnchor.tableId) ?? null)
			: null;

		return (
			<div className="space-y-3">
				<ReservationsFloorMap
					section={activeSection}
					tables={tables}
					reservations={reservations}
					openTableId={openTableId}
					onTableClick={(tableId, screenX, screenY) => {
						if (mapAnchor?.tableId === tableId) {
							// Clicking the same table again → close
							setMapAnchor(null);
							onOpenTableChange(null);
						} else {
							setMapAnchor({ tableId, x: screenX, y: screenY });
							onOpenTableChange(tableId);
						}
					}}
					onStageClick={() => {
						setMapAnchor(null);
						onOpenTableChange(null);
					}}
					{...sharedActionProps}
				/>

				{activeTable && mapAnchor && (
					<MapTableCard
						table={activeTable}
						linkedReservation={
							primaryReservationByTableId.get(activeTable.id) ?? null
						}
						screenX={mapAnchor.x}
						screenY={mapAnchor.y}
						onClose={() => {
							setMapAnchor(null);
							onOpenTableChange(null);
						}}
						{...sharedActionProps}
					/>
				)}
			</div>
		);
	}

	// Grid (card) view — default
	return (
		<>
			<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
				{tables.map((table) => {
					const linkedReservation =
						primaryReservationByTableId.get(table.id) ?? null;
					return (
						<TablePopoverCard
							key={table.id}
							table={table}
							linkedReservation={linkedReservation}
							isOpen={openTableId === table.id}
							onOpenChange={(open) => onOpenTableChange(open ? table.id : null)}
							{...sharedActionProps}
						/>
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
