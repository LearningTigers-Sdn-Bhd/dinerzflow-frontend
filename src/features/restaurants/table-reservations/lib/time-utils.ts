import {
	addMinutes,
	differenceInMinutes,
	format,
	isAfter,
	isBefore,
	isEqual,
	parse,
	parseISO,
} from "date-fns";
import type { ReservationFeatureConfig } from "@/server/api/table-reservations/schema";

/**
 * Generates an array of 15-minute slots for a given time range.
 */
export function generateTimeSlots(startStr: string, endStr: string) {
	const slots: string[] = [];
	let current = parse(startStr, "HH:mm", new Date());
	const end = parse(endStr, "HH:mm", new Date());

	while (isBefore(current, end)) {
		slots.push(format(current, "HH:mm"));
		current = addMinutes(current, 15);
	}

	return slots;
}

/**
 * Extracts the UTC HH:mm from an ISO datetime string or Date object.
 *
 * The backend (Rails, no timezone config) stores datetimes as UTC. The
 * user enters times as plain wall-clock values with no timezone suffix, so
 * we must always read back the UTC hours — never the local-browser hours —
 * to avoid phantom offsets in non-UTC timezones.
 */
export function extractTime(time: string | Date): string {
	try {
		const d = typeof time === "string" ? parseISO(time) : time;
		if (Number.isNaN(d.getTime())) return "00:00";

		const hh = String(d.getUTCHours()).padStart(2, "0");
		const mm = String(d.getUTCMinutes()).padStart(2, "0");
		return `${hh}:${mm}`;
	} catch {
		return "00:00";
	}
}

/**
 * Extracts YYYY-MM-DD (UTC date) from an ISO datetime string.
 * Uses UTC date components to stay consistent with UTC wall-clock storage.
 */
export function extractDate(isoString: string): string {
	try {
		const d = parseISO(isoString);
		const yyyy = d.getUTCFullYear();
		const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
		const dd = String(d.getUTCDate()).padStart(2, "0");
		return `${yyyy}-${mm}-${dd}`;
	} catch {
		return "";
	}
}

/**
 * Combine a YYYY-MM-DD date with a HH:MM time into an ISO datetime string.
 * Assumes the input time is already intended as UTC wall-clock time.
 */
export function combineDateTime(date: string, time: string): string {
	return `${date}T${time}:00`;
}

/**
 * Calculates the visual width of a reservation bar based on its duration.
 * Unit: 1 minute = (slotWidth / 15) pixels.
 */
export function getReservationWidth(
	startTime: string | Date,
	endTime: string | Date,
	slotWidth: number,
) {
	const base = new Date();
	const start = parse(extractTime(startTime), "HH:mm", base);
	const end = parse(extractTime(endTime), "HH:mm", base);
	const duration = differenceInMinutes(end, start);
	return (duration / 15) * slotWidth;
}

/**
 * Calculates the horizontal offset of a reservation bar from the shift start.
 */
export function getTimeOffset(
	startTime: string | Date,
	shiftStart: string,
	slotWidth: number,
) {
	const base = new Date();
	const start = parse(extractTime(startTime), "HH:mm", base);
	const shiftBegin = parse(shiftStart, "HH:mm", base);

	const minutesFromStart = differenceInMinutes(start, shiftBegin);
	return (minutesFromStart / 15) * slotWidth;
}

/**
 * Snaps a date to the nearest 15-minute interval.
 */
export function snapToInterval(date: Date, interval = 15) {
	const minutes = date.getMinutes();
	const snappedMinutes = Math.round(minutes / interval) * interval;
	const newDate = new Date(date);
	newDate.setMinutes(snappedMinutes);
	newDate.setSeconds(0);
	newDate.setMilliseconds(0);
	return newDate;
}

/**
 * Checks if a specific time falls within a reservation's range.
 */
export function isTimeInReservation(
	checkTime: Date,
	reservation: { start_time: string; end_time: string },
) {
	const start = parseISO(reservation.start_time);
	const end = parseISO(reservation.end_time);

	return (
		(isEqual(checkTime, start) || isAfter(checkTime, start)) &&
		isBefore(checkTime, end)
	);
}

// ── Shift Constants & Defaults ───────────────────────────────────────────────

export const DEFAULT_SHIFT_BOUNDARIES = {
	open_hour: "07:00",
	close_hour: "23:00",
	breakfast_end_hour: "11:00",
	lunch_start_hour: "11:00",
	lunch_end_hour: "17:00",
	dinner_start_hour: "17:00",
	dinner_end_hour: "23:00",
};

export const DEFAULT_SHIFT_DURATIONS = {
	breakfast: 45,
	lunch: 60,
	dinner: 75,
};

// ── Shift Helpers ─────────────────────────────────────────────────────────────

type Shift = "breakfast" | "lunch" | "dinner";

export function addMinutesToTime(time: string, durationMins: number): string {
	const [hourPart, minutePart] = time.split(":");
	const hours = Number.parseInt(hourPart || "0", 10);
	const minutes = Number.parseInt(minutePart || "0", 10);
	const totalMinutes = (hours * 60 + minutes + durationMins) % (24 * 60);
	const nextHours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
	const nextMinutes = String(totalMinutes % 60).padStart(2, "0");
	return `${nextHours}:${nextMinutes}`;
}

export function getDurationMins(
	shift: Shift,
	config?: ReservationFeatureConfig,
): number {
	const configured = config?.period?.[shift];
	if (typeof configured === "number" && configured > 0) {
		return configured;
	}
	return DEFAULT_SHIFT_DURATIONS[shift];
}

/**
 * Derives the default start time for a shift.
 * Prefers actual shift boundary hours from featureConfig when available.
 */
export function defaultStartTimeForShift(
	shift: Shift,
	config?: ReservationFeatureConfig,
): string {
	const boundaries = config?.shift_boundaries;

	if (shift === "breakfast") {
		return config?.open_hour ?? DEFAULT_SHIFT_BOUNDARIES.open_hour;
	}
	if (shift === "lunch") {
		return (
			boundaries?.lunch_start_hour ?? DEFAULT_SHIFT_BOUNDARIES.lunch_start_hour
		);
	}
	// dinner
	return (
		boundaries?.dinner_start_hour ?? DEFAULT_SHIFT_BOUNDARIES.dinner_start_hour
	);
}
