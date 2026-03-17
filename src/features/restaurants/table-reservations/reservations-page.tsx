import { Link } from "@tanstack/react-router";
import { CalendarDays, LayoutPanelTop } from "lucide-react";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/utils";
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
	const { search, shouldShowEmptyState, isLoading, permissions, publicId } =
		useReservations();

	return (
		<div className="space-y-6 flex flex-col h-full relative">
			<Heading
				title="Table Reservations"
				description="Manage your restaurant table planning and customer bookings."
				icon={CalendarDays}
			/>

			<ReservationsToolbar />

			<div className="border-2 rounded-xl bg-muted/5 p-4 space-y-4 min-h-[400px] flex flex-col">
				{shouldShowEmptyState ? (
					<Empty className="flex-1">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<LayoutPanelTop className="size-4" />
							</EmptyMedia>
							<EmptyTitle>No Sections Found</EmptyTitle>
							<EmptyDescription>
								{permissions.canManageSections
									? "You haven't created any sections for this restaurant yet. Sections are required to organize your tables."
									: "This restaurant hasn't set up any floor sections yet. Please inform your restaurant owner or administrator to configure the table planning."}
							</EmptyDescription>
						</EmptyHeader>
						{permissions.canManageSections && (
							<EmptyContent>
								<Link
									to="/restaurants/$publicId/table-planning"
									params={{ publicId }}
									className={cn(
										buttonVariants({ variant: "default" }),
										"bg-rose-600 hover:bg-rose-700",
									)}
								>
									Go to Table Planning
								</Link>
							</EmptyContent>
						)}
					</Empty>
				) : isLoading ? (
					<div className="flex-1 flex flex-col items-center justify-center gap-2 text-muted-foreground py-20">
						<div className="size-8 rounded-full border-2 border-rose-600 border-t-transparent animate-spin" />
						<p className="text-sm font-medium">Loading section data...</p>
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
