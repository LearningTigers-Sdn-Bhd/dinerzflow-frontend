import { Suspense } from "react";
import { CalendarDays } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	ReservationsProvider,
	useReservations,
} from "./context/reservations-context";
import { ReservationsToolbar } from "./reservations-toolbar";
import { ReservationsViewContainer } from "./reservations-view-container";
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
		restaurant,
		sections,
		activeSectionId,
		reservations,
		isDrawerOpen,
		permissions,
		handleDateChange,
		onSearchChange,
		onReserve,
		shouldShowEmptyState,
	} = useReservations();

	return (
		<div className="space-y-6 flex flex-col h-full relative">
			<Heading
				title="Table Reservations"
				description="Manage your restaurant table planning and customer bookings."
				icon={CalendarDays}
			/>

			<ReservationsToolbar
				restaurant={restaurant}
				search={search}
				sections={sections}
				activeSectionId={activeSectionId}
				reservationsCount={reservations.length}
				isDrawerOpen={isDrawerOpen}
				canCreateReservations={permissions.canCreateReservations}
				canConfigureReservations={permissions.canConfigureReservations}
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
				onViewChange={(view) => onSearchChange({ view })}
			/>

			<div className="border-2 rounded-xl bg-muted/5 p-4 space-y-4">
				{shouldShowEmptyState ? (
					<div className="py-10 text-center text-muted-foreground">
						No sections found. Create one in Table Planning first.
					</div>
				) : (
					<ReservationsViewContainer view={search.view} />
				)}
			</div>
		</div>
	);
}

export function ReservationsPage(props: ReservationsPageProps) {
	return (
		<Suspense
			fallback={
				<div className="h-full flex flex-col items-center justify-center gap-4 py-20">
					<div className="size-10 rounded-full border-4 border-rose-600 border-t-transparent animate-spin" />
					<p className="text-sm font-medium text-muted-foreground">
						Preparing reservations dashboard...
					</p>
				</div>
			}
		>
			<ReservationsProvider {...props}>
				<ReservationsContent />
			</ReservationsProvider>
		</Suspense>
	);
}
