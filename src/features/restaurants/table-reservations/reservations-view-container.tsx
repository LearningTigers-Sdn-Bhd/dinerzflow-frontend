import { Link } from "@tanstack/react-router";
import { LayoutPanelTop } from "lucide-react";
import { lazy, Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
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
	const { tables, permissions, publicId } = useReservations();

	if (tables.length === 0) {
		return (
			<Empty className="flex-1 py-12">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<LayoutPanelTop className="size-4" />
					</EmptyMedia>
					<EmptyTitle>No Tables in this Section</EmptyTitle>
					<EmptyDescription>
						{permissions.canManageTables
							? "This section doesn't have any tables assigned yet. Add some tables in the planning view to start taking reservations."
							: "There are no tables configured for this section yet. Please inform your restaurant owner or administrator to add tables to this area."}
					</EmptyDescription>
				</EmptyHeader>
				{permissions.canManageTables && (
					<EmptyContent>
						<Link
							to="/restaurants/$publicId/table-planning"
							params={{ publicId }}
							className={cn(
								buttonVariants({ variant: "default" }),
								"bg-rose-600 hover:bg-rose-700",
							)}
						>
							Configure Tables
						</Link>
					</EmptyContent>
				)}
			</Empty>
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
