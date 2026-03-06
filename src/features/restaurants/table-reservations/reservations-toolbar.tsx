import { format, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Section } from "@/server/api/table-planning/schema";
import type { ReservationSearchValues } from "./search";
import { SectionDropdown } from "./section-dropdown";

interface ReservationsToolbarProps {
	search: ReservationSearchValues;
	sections: Section[];
	activeSectionId?: string;
	reservationsCount: number;
	isDrawerOpen: boolean;
	canCreateReservations: boolean;
	onPrevDate: () => void;
	onNextDate: () => void;
	onShiftChange: (shift: "lunch" | "dinner") => void;
	onSectionChange: (sectionId: string) => void;
	onReserve: () => void;
	onToggleDrawer: () => void;
}

export function ReservationsToolbar({
	search,
	sections,
	activeSectionId,
	reservationsCount,
	isDrawerOpen,
	canCreateReservations,
	onPrevDate,
	onNextDate,
	onShiftChange,
	onSectionChange,
	onReserve,
	onToggleDrawer,
}: ReservationsToolbarProps) {
	return (
		<div className="flex flex-wrap items-center gap-4 bg-muted/20 p-4 rounded-xl border-2 border-dashed">
			<div className="flex items-center gap-2">
				<Button variant="outline" size="sm" onClick={onPrevDate}>
					<ChevronLeft className="mr-1 size-4" />
					Prev
				</Button>
				<div className="min-w-[140px] text-center text-sm font-medium">
					{format(parseISO(search.date), "EEE d MMM")}
				</div>
				<Button variant="outline" size="sm" onClick={onNextDate}>
					Next
					<ChevronRight className="ml-1 size-4" />
				</Button>
			</div>

			<div className="flex items-center gap-2 rounded-lg border p-1">
				<Button
					size="sm"
					variant={search.shift === "lunch" ? "default" : "ghost"}
					onClick={() => onShiftChange("lunch")}
				>
					Lunch
				</Button>
				<Button
					size="sm"
					variant={search.shift === "dinner" ? "default" : "ghost"}
					onClick={() => onShiftChange("dinner")}
				>
					Dinner
				</Button>
			</div>

			<div className="flex items-center gap-2 md:ml-auto">
				<SectionDropdown
					sections={sections}
					activeSectionId={activeSectionId}
					onSectionChange={onSectionChange}
				/>

				<Button size="sm" onClick={onReserve} disabled={!canCreateReservations}>
					<Plus className="mr-1 size-4" />
					Reserve
				</Button>

				<Button variant="outline" size="sm" onClick={onToggleDrawer}>
					<ClipboardList className="mr-1 size-4" />
					{reservationsCount}
					<span className="ml-1">{isDrawerOpen ? "Close" : "Open"}</span>
				</Button>
			</div>
		</div>
	);
}
