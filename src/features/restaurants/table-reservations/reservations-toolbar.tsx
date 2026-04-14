import { Link, useNavigate } from "@tanstack/react-router";
import {
	ChevronLeft,
	ChevronRight,
	GanttChart,
	History,
	Map as MapIcon,
	Plus,
} from "lucide-react";
import { memo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { addDaysInZone, formatToLocal, localToUtcIso } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import { useReservations } from "./context/reservations-context";
import { ReservationConfigurationSheet } from "./reservation-configuration-sheet";
import { SectionDropdown } from "./section-dropdown";

// ── Components ────────────────────────────────────────────────────────────────

const DateSection = memo(() => {
	const { search, restaurantTimezone } = useReservations();
	const navigate = useNavigate();
	const [isOpen, setIsOpen] = useState(false);

	const prevDate = addDaysInZone(search.date, -1, restaurantTimezone);
	const nextDate = addDaysInZone(search.date, 1, restaurantTimezone);
	const displayDate =
		localToUtcIso(`${search.date}T00:00:00`, restaurantTimezone) ??
		`${search.date}T00:00:00Z`;

	const btnClass =
		"shrink-0 hover:bg-muted size-9 p-0 flex items-center justify-center rounded-md transition-colors";

	const handleDateSelect = (date: Date | undefined) => {
		if (date) {
			const dateStr = formatToLocal(date, restaurantTimezone, "yyyy-MM-dd");
			navigate({
				to: ".",
				search: (prev) => ({ ...prev, date: dateStr }),
			});
			setIsOpen(false);
		}
	};

	return (
		<div className="flex flex-col items-center gap-4">
			<div className="flex w-full items-center justify-center gap-4 md:gap-8">
				<Link
					to="."
					search={(prev) => ({ ...prev, date: prevDate })}
					className={btnClass}
					preload="intent"
					aria-label="Previous day"
				>
					<ChevronLeft className="size-6" />
				</Link>

				<Popover open={isOpen} onOpenChange={setIsOpen}>
					<PopoverTrigger
						render={
							<button
								type="button"
								className="min-w-max cursor-pointer text-center font-bold text-foreground text-xl tracking-tight outline-none transition-colors hover:text-rose-600 md:text-2xl"
							/>
						}
					>
						{formatToLocal(displayDate, restaurantTimezone, "dd MMM yyyy")}
					</PopoverTrigger>
					<PopoverContent className="w-auto p-0" align="center">
						<Calendar
							mode="single"
							selected={new Date(search.date)}
							onSelect={handleDateSelect}
							initialFocus
						/>
					</PopoverContent>
				</Popover>

				<Link
					to="."
					search={(prev) => ({ ...prev, date: nextDate })}
					className={btnClass}
					preload="intent"
					aria-label="Next day"
				>
					<ChevronRight className="size-6" />
				</Link>
			</div>

			<div className="w-full max-w-sm">
				<SectionDropdown />
			</div>
		</div>
	);
});

const ViewSwitcher = memo(() => {
	const { search } = useReservations();

	const getBtnClass = (view: "timeline" | "map") =>
		cn(
			"flex h-8 flex-1 items-center justify-center gap-2 rounded-lg px-4 font-medium text-xs transition-all duration-200 lg:flex-none",
			search.view === view
				? "bg-rose-600 text-white shadow-sm hover:bg-rose-700"
				: "text-muted-foreground hover:bg-muted hover:text-foreground",
		);

	return (
		<div className="flex w-full justify-center lg:w-auto lg:justify-start">
			<div className="no-scrollbar flex w-full max-w-md items-center gap-1 overflow-x-auto rounded-xl border bg-muted/50 p-1 lg:w-auto lg:max-w-none">
				<Link
					to="."
					search={(prev) => ({ ...prev, view: "timeline" })}
					className={getBtnClass("timeline")}
					preload="intent"
				>
					<GanttChart className="size-4" />
					Timeline
				</Link>
				<Link
					to="."
					search={(prev) => ({ ...prev, view: "map" })}
					className={getBtnClass("map")}
					preload="intent"
				>
					<MapIcon className="size-4" />
					Map
				</Link>
			</div>
		</div>
	);
});

const ShiftSwitcher = memo(() => {
	const { search, featureConfig } = useReservations();
	const isBreakfastEnabled = Boolean(featureConfig?.period?.breakfast);

	const getBtnClass = (shift: "breakfast" | "lunch" | "dinner") =>
		cn(
			"flex h-8 flex-1 items-center justify-center rounded-lg px-4 font-medium text-xs transition-all duration-200 lg:flex-none",
			search.shift === shift
				? "bg-rose-600 text-white shadow-sm hover:bg-rose-700"
				: "text-muted-foreground hover:bg-muted hover:text-foreground",
		);

	return (
		<div className="flex w-full justify-center lg:w-auto">
			<div className="no-scrollbar flex w-full max-w-md items-center gap-1 overflow-x-auto rounded-xl border bg-muted/50 p-1 lg:w-auto lg:max-w-none">
				{isBreakfastEnabled ? (
					<Link
						to="."
						search={(prev) => ({ ...prev, shift: "breakfast" })}
						className={getBtnClass("breakfast")}
						preload="intent"
					>
						Breakfast
					</Link>
				) : null}
				<Link
					to="."
					search={(prev) => ({ ...prev, shift: "lunch" })}
					className={getBtnClass("lunch")}
					preload="intent"
				>
					Lunch
				</Link>
				<Link
					to="."
					search={(prev) => ({ ...prev, shift: "dinner" })}
					className={getBtnClass("dinner")}
					preload="intent"
				>
					Dinner
				</Link>
			</div>
		</div>
	);
});

const ToolbarActions = memo(() => {
	const {
		restaurant,
		permissions,
		onReserve,
		isDrawerOpen,
		setIsDrawerOpen,
		reservations,
	} = useReservations();

	return (
		<div className="flex w-full items-center justify-center lg:w-auto lg:justify-end">
			<div className="flex w-full max-w-md items-center gap-2 lg:w-auto lg:max-w-none">
				<Button
					size="sm"
					onClick={() => onReserve()}
					disabled={!permissions.canCreateReservations}
					className="h-9 flex-1 bg-rose-600 px-4 font-semibold text-white shadow-sm hover:bg-rose-700 lg:flex-none"
				>
					<Plus className="mr-1 size-4" />
					Reserve
				</Button>

				<Button
					variant="outline"
					size="sm"
					onClick={() => setIsDrawerOpen(!isDrawerOpen)}
					className="flex h-9 flex-1 items-center gap-2 border-muted-foreground/20 bg-background px-4 lg:flex-none"
				>
					<History className="size-4" />
					<span>
						{reservations.length} {isDrawerOpen ? "Close" : "Logs"}
					</span>
				</Button>

				<div className="shrink-0">
					<ReservationConfigurationSheet
						restaurant={restaurant}
						canConfigure={permissions.canConfigureReservations}
					/>
				</div>
			</div>
		</div>
	);
});

// ── Main Export ───────────────────────────────────────────────────────────────

export function ReservationsToolbar() {
	return (
		<div className="flex flex-col gap-3 rounded-2xl border bg-background p-3 shadow-sm md:gap-6 md:p-6">
			<DateSection />
			<div className="flex flex-col items-center gap-3 lg:grid lg:grid-cols-3 lg:gap-2">
				<ViewSwitcher />
				<ShiftSwitcher />
				<ToolbarActions />
			</div>
		</div>
	);
}
