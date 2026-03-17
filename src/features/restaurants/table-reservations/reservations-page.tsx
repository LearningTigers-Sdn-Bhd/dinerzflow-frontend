import { CalendarDays } from "lucide-react";
import { Suspense } from "react";
import { Heading } from "@/components/ui/heading";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	ReservationsProvider,
	useReservations,
} from "./context/reservations-context";
import { ReservationLogsSheet } from "./reservation-logs-sheet";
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
	const { search, shouldShowEmptyState } = useReservations();

	return (
		<div className="space-y-6 flex flex-col h-full relative">
			<Heading
				title="Table Reservations"
				description="Manage your restaurant table planning and customer bookings."
				icon={CalendarDays}
			/>

			<ReservationsToolbar />

			<div className="border-2 rounded-xl bg-muted/5 p-4 space-y-4">
				{shouldShowEmptyState ? (
					<div className="py-10 text-center text-muted-foreground">
						No sections found. Create one in Table Planning first.
					</div>
				) : (
					<ReservationsViewContainer view={search.view} />
				)}
			</div>

			<ReservationLogsSheet />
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
