import { CalendarDays } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	ReservationsProvider,
	useReservations,
} from "./context/reservations-context";
import { ReservationsBookingsPanel } from "./reservations-bookings-panel";
import { ReservationsGrid } from "./reservations-grid";
import { ReservationsToolbar } from "./reservations-toolbar";
import type { ReservationSearchValues } from "./search";

interface ReservationsPageProps {
	publicId: string;
	restaurant: Restaurant;
	search: ReservationSearchValues;
	onSearchChange: (
		updates: Partial<ReservationSearchValues>,
		options?: { replace?: boolean },
	) => void;
}

function ReservationsContent() {
	const {
		search,
		sections,
		activeSectionId,
		reservations,
		isDrawerOpen,
		permissions,
		handleDateChange,
		onSearchChange,
		onReserve,
		shouldShowEmptyState,
		tables,
		openTableId,
		setOpenTableId,
		onWalkIn,
		updateReservationStatus,
		handleCancelReservation,
	} = useReservations();

	return (
		<div className="space-y-6 flex flex-col h-full relative">
			<Heading
				title="Table Reservations"
				description="Manage your restaurant table planning and customer bookings."
				icon={CalendarDays}
			/>

			<ReservationsToolbar
				search={search}
				sections={sections}
				activeSectionId={activeSectionId}
				reservationsCount={reservations.length}
				isDrawerOpen={isDrawerOpen}
				canCreateReservations={permissions.canCreateReservations}
				onPrevDate={() => handleDateChange(-1)}
				onNextDate={() => handleDateChange(1)}
				onShiftChange={(shift) => onSearchChange({ shift })}
				onSectionChange={(sectionId) =>
					onSearchChange({ section_id: sectionId })
				}
				onReserve={onReserve}
				onToggleDrawer={() =>
					onSearchChange({ drawer: isDrawerOpen ? "closed" : "open" })
				}
			/>

			<div className="border-2 rounded-xl bg-muted/5 p-4 space-y-4">
				{shouldShowEmptyState ? (
					<div className="py-10 text-center text-muted-foreground">
						No sections found. Create one in Table Planning first.
					</div>
				) : (
					<ReservationsGrid
						tables={tables}
						reservations={reservations}
						openTableId={openTableId}
						onOpenTableChange={setOpenTableId}
						canCreateReservations={permissions.canCreateReservations}
						canUpdateReservations={permissions.canUpdateReservations}
						canCancelReservation={permissions.canCancelReservation}
						onReserve={onReserve}
						onWalkIn={onWalkIn}
						onSeat={(reservation) =>
							updateReservationStatus(reservation, "seated")
						}
						onClear={(reservation) =>
							updateReservationStatus(reservation, "cleared")
						}
						onCancel={handleCancelReservation}
					/>
				)}

				{isDrawerOpen && (
					<ReservationsBookingsPanel
						reservations={reservations}
						shift={search.shift}
					/>
				)}
			</div>
		</div>
	);
}

export function ReservationsPage(props: ReservationsPageProps) {
	return (
		<ReservationsProvider {...props}>
			<ReservationsContent />
		</ReservationsProvider>
	);
}
