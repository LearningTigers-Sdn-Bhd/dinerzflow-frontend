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
		<div className="relative flex h-full flex-col space-y-6">
			<Heading
				title="Table Reservations"
				description="Manage your restaurant table planning and customer bookings."
				icon={CalendarDays}
			/>

			<ReservationsToolbar />

			<div className="flex min-h-[400px] flex-col space-y-4 rounded-xl border-2 bg-muted/5 p-4">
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
					<div className="flex flex-1 flex-col items-center justify-center gap-2 py-20 text-muted-foreground">
						<div className="size-8 animate-spin rounded-full border-2 border-rose-600 border-t-transparent" />
						<p className="font-medium text-sm">Loading section data...</p>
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
				<div className="flex h-full flex-col items-center justify-center gap-4 py-20">
					<div className="size-10 animate-spin rounded-full border-4 border-rose-600 border-t-transparent" />
					<p className="font-medium text-muted-foreground text-sm">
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
