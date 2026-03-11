import type { Section, Table } from "@/server/api/table-planning/schema";
import type { Reservation } from "@/server/api/table-reservations/schema";
import { useReservations } from "./context/reservations-context";
import { ReservationsFloorMap } from "./reservations-floor-map";
import { ReservationsTimeline } from "./reservations-timeline";

interface ReservationsViewContainerProps {
	view: "timeline" | "map";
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

// ---- Main container component ----

export function ReservationsViewContainer({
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
}: ReservationsViewContainerProps) {
	const { onSearchChange } = useReservations();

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

	if (view === "timeline") {
		return <ReservationsTimeline />;
	}

	// Floor map view — now opens side-sheet instead of floating card
	if (!activeSection) {
		return (
			<div className="py-10 text-center text-muted-foreground">
				No active section selected.
			</div>
		);
	}

	return (
		<div className="space-y-3">
			<ReservationsFloorMap
				section={activeSection}
				tables={tables}
				reservations={reservations}
				openTableId={openTableId}
				onTableClick={(tableId) => {
					onOpenTableChange(tableId);
					onSearchChange({ drawer: "open" });
				}}
				onStageClick={() => {
					onOpenTableChange(null);
				}}
				{...sharedActionProps}
			/>
		</div>
	);
}
