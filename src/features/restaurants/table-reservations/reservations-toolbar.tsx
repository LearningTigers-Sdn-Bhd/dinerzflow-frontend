import { format, parseISO } from "date-fns";
import {
	ChevronLeft,
	ChevronRight,
	GanttChart,
	History,
	Map as MapIcon,
	Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Restaurant } from "@/server/api/restaurants/schema";
import type { Section } from "@/server/api/table-planning/schema";
import type { ReservationFeatureConfig } from "@/server/api/table-reservations/schema";
import { ReservationConfigurationSheet } from "./reservation-configuration-sheet";
import type { ReservationSearchValues } from "./search";
import { SectionDropdown } from "./section-dropdown";

interface ReservationsToolbarProps {
	restaurant: Restaurant;
	search: ReservationSearchValues;
	sections: Section[];
	activeSectionId?: string;
	reservationsCount: number;
	isDrawerOpen: boolean;
	canCreateReservations: boolean;
	canConfigureReservations: boolean;
	onPrevDate: () => void;
	onNextDate: () => void;
	onShiftChange: (shift: "breakfast" | "lunch" | "dinner") => void;
	onSectionChange: (sectionId: string) => void;
	onReserve: () => void;
	onToggleDrawer: () => void;
	onViewChange: (view: "timeline" | "map") => void;
}

export function ReservationsToolbar({
	restaurant,
	search,
	sections,
	activeSectionId,
	reservationsCount,
	isDrawerOpen,
	canCreateReservations,
	canConfigureReservations,
	onPrevDate,
	onNextDate,
	onShiftChange,
	onSectionChange,
	onReserve,
	onToggleDrawer,
	onViewChange,
}: ReservationsToolbarProps) {
	const feature = restaurant.features?.find(
		(f) => f.feature === "table_reservation",
	);
	const config = feature?.config as ReservationFeatureConfig | undefined;
	const isBreakfastEnabled = Boolean(config?.period?.breakfast);

	return (
		<div className="flex flex-col gap-3 md:gap-6 bg-background p-3 md:p-6 rounded-2xl border shadow-sm">
			{/* Row 1: Date & Section (Centered) */}
			<div className="flex flex-col items-center gap-3">
				<div className="text-xl md:text-2xl font-bold tracking-tight text-center text-foreground">
					{format(parseISO(search.date), "EEEE, do MMMM yyyy")}
				</div>
				<div className="flex items-center gap-2 md:gap-4 w-full max-w-md">
					<Button
						variant="ghost"
						size="icon"
						onClick={onPrevDate}
						className="shrink-0 hover:bg-muted"
					>
						<ChevronLeft className="size-5" />
					</Button>

					<div className="flex-1 min-w-0">
						<SectionDropdown
							sections={sections}
							activeSectionId={activeSectionId}
							onSectionChange={onSectionChange}
						/>
					</div>

					<Button
						variant="ghost"
						size="icon"
						onClick={onNextDate}
						className="shrink-0 hover:bg-muted"
					>
						<ChevronRight className="size-5" />
					</Button>
				</div>
			</div>

			{/* Row 2: Switches & Actions */}
			<div className="flex flex-col lg:grid lg:grid-cols-3 items-center gap-3 lg:gap-2">
				{/* Left: Layout Switch */}
				<div className="flex justify-center lg:justify-start w-full lg:w-auto">
					<div className="flex items-center gap-1 bg-muted/50 rounded-xl p-1 border w-full max-w-md lg:max-w-none lg:w-auto overflow-x-auto no-scrollbar">
						<Button
							size="sm"
							variant="ghost"
							onClick={() => onViewChange("timeline")}
							className={cn(
								"flex-1 lg:flex-none px-4 transition-all duration-200",
								search.view === "timeline"
									? "bg-rose-600 text-white shadow-sm hover:bg-rose-700 hover:text-white"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							<GanttChart className="size-4 mr-2" />
							Timeline
						</Button>
						<Button
							size="sm"
							variant="ghost"
							onClick={() => onViewChange("map")}
							className={cn(
								"flex-1 lg:flex-none px-4 transition-all duration-200",
								search.view === "map"
									? "bg-rose-600 text-white shadow-sm hover:bg-rose-700 hover:text-white"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							<MapIcon className="size-4 mr-2" />
							Map
						</Button>
					</div>
				</div>

				{/* Center: Shift Switch */}
				<div className="flex justify-center w-full lg:w-auto">
					<div className="flex items-center gap-1 bg-muted/50 rounded-xl p-1 border w-full max-w-md lg:max-w-none lg:w-auto overflow-x-auto no-scrollbar">
						{isBreakfastEnabled && (
							<Button
								size="sm"
								variant="ghost"
								onClick={() => onShiftChange("breakfast")}
								className={cn(
									"flex-1 lg:flex-none px-4 transition-all duration-200",
									search.shift === "breakfast"
										? "bg-rose-600 text-white shadow-sm hover:bg-rose-700 hover:text-white"
										: "text-muted-foreground hover:text-foreground",
								)}
							>
								Breakfast
							</Button>
						)}
						<Button
							size="sm"
							variant="ghost"
							onClick={() => onShiftChange("lunch")}
							className={cn(
								"flex-1 lg:flex-none px-4 transition-all duration-200",
								search.shift === "lunch"
									? "bg-rose-600 text-white shadow-sm hover:bg-rose-700 hover:text-white"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							Lunch
						</Button>
						<Button
							size="sm"
							variant="ghost"
							onClick={() => onShiftChange("dinner")}
							className={cn(
								"flex-1 lg:flex-none px-4 transition-all duration-200",
								search.shift === "dinner"
									? "bg-rose-600 text-white shadow-sm hover:bg-rose-700 hover:text-white"
									: "text-muted-foreground hover:text-foreground",
							)}
						>
							Dinner
						</Button>
					</div>
				</div>

				{/* Right: Actions */}
				<div className="flex justify-center lg:justify-end items-center w-full lg:w-auto">
					<div className="flex items-center gap-2 w-full max-w-md lg:max-w-none lg:w-auto">
						<Button
							size="sm"
							onClick={onReserve}
							disabled={!canCreateReservations}
							className="bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm flex-1 lg:flex-none h-9 px-4"
						>
							<Plus className="mr-1 size-4" />
							Reserve
						</Button>

						<Button
							variant="outline"
							size="sm"
							onClick={onToggleDrawer}
							className="flex items-center gap-2 bg-background flex-1 lg:flex-none h-9 px-4 border-muted-foreground/20"
						>
							<History className="size-4" />
							<span>
								{reservationsCount} {isDrawerOpen ? "Close" : "Logs"}
							</span>
						</Button>

						<div className="shrink-0">
							<ReservationConfigurationSheet
								restaurant={restaurant}
								canConfigure={canConfigureReservations}
							/>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
