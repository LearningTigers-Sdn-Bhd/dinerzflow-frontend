import { lazy, Suspense } from "react";
import { useReservations } from "./context/reservations-context";
import { ReservationsTimeline } from "./reservations-timeline";

const ReservationsFloorMap = lazy(() =>
	import("./reservations-floor-map").then((m) => ({
		default: m.ReservationsFloorMap,
	})),
);

interface ReservationsViewContainerProps {
	view: "timeline" | "map";
}

// ---- Main container component ----

export function ReservationsViewContainer({
	view,
}: ReservationsViewContainerProps) {
	const { tables } = useReservations();

	if (tables.length === 0) {
		return (
			<div className="py-10 text-center text-muted-foreground">
				No tables in this section yet.
			</div>
		);
	}

	if (view === "timeline") {
		return <ReservationsTimeline />;
	}

	return (
		<Suspense
			fallback={
				<div className="py-20 flex flex-col items-center justify-center gap-2 text-muted-foreground">
					<div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
					<p className="text-sm font-medium">Loading floor map...</p>
				</div>
			}
		>
			<ReservationsFloorMap />
		</Suspense>
	);
}
