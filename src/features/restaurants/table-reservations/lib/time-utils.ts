import {
	addDays,
	addMinutes,
	differenceInMinutes,
	format,
	isAfter,
	isBefore,
	isEqual,
	parse,
	parseISO,
} from "date-fns";
import {
	formatToLocal,
	getCurrentLocalDate,
	localToUtcIso,
	UI_TIME_ZONE,
} from "@/lib/datetime";
import type { ReservationFeatureConfig } from "@/server/api/table-reservations/schema";

/**
 * Generates an array of 15-minute slots for a given time range.
 * Handles ranges that cross midnight (e.g., 22:00 to 01:00).
 */
export function generateTimeSlots(startStr: string, endStr: string) {
	const slots: string[] = [];
	const base = new Date();
	let current = parse(startStr, "HH:mm", base);
	let end = parse(endStr, "HH:mm", base);

	// If end is before or same as start, it means we've wrapped to the next day
	if (isBefore(end, current) || isEqual(end, current)) {
		end = addDays(end, 1);
	}

	while (isBefore(current, end)) {
		slots.push(format(current, "HH:mm"));
		current = addMinutes(current, 15);
	}

	return slots;
}

/**
 * Extracts HH:mm from an ISO datetime string or Date object in a timezone.
 */
export function extractTime(
	time: string | Date,
	timezone = UI_TIME_ZONE,
): string {
	try {
		const formatted = formatToLocal(time, timezone, "HH:mm");
		return formatted || "00:00";
	} catch {
		return "00:00";
	}
}

/**
 * Extracts YYYY-MM-DD from an ISO datetime string in a timezone.
 */
export function extractDate(
	isoString: string,
	timezone = UI_TIME_ZONE,
): string {
	try {
		return formatToLocal(isoString, timezone, "yyyy-MM-dd");
	} catch {
		return "";
	}
}

/**
 * Combine a YYYY-MM-DD date with HH:MM and convert to UTC ISO datetime.
 */
export function combineDateTime(
	date: string,
	time: string,
	timezone = UI_TIME_ZONE,
): string {
	return localToUtcIso(`${date}T${time}:00`, timezone) ?? `${date}T${time}:00Z`;
}

/**
 * Calculates the visual width of a reservation bar based on its duration.
 * Unit: 1 minute = (slotWidth / 15) pixels.
 * Handles durations that cross midnight.
 */
export function getReservationWidth(
	startTime: string | Date,
	endTime: string | Date,
	slotWidth: number,
	timezone = UI_TIME_ZONE,
) {
	const base = new Date();
	const start = parse(extractTime(startTime, timezone), "HH:mm", base);
	let end = parse(extractTime(endTime, timezone), "HH:mm", base);

	if (isBefore(end, start)) {
		end = addDays(end, 1);
	}

	const duration = differenceInMinutes(end, start);
	return (duration / 15) * slotWidth;
}

/**
 * Calculates the horizontal offset of a reservation bar from the display start.
 * Handles wrap-around if the reservation is on the "next" day relative to shift start.
 */
export function getTimeOffset(
	startTime: string | Date,
	displayStart: string,
	slotWidth: number,
	timezone = UI_TIME_ZONE,
) {
	const base = new Date();

	// If startTime is a string, check if it's an ISO string or a simple HH:mm
	let timeStr: string;
	if (typeof startTime === "string") {
		if (startTime.includes("T")) {
			// It's an ISO string, extract time part
			timeStr = extractTime(startTime, timezone);
		} else {
			// It's already an HH:mm string
			timeStr = startTime;
		}
	} else {
		// It's a Date object
		timeStr = extractTime(startTime, timezone);
	}

	const start = parse(timeStr, "HH:mm", base);
	const shiftBegin = parse(displayStart, "HH:mm", base);

	let minutesFromStart = differenceInMinutes(start, shiftBegin);

	// If the offset is very negative (e.g. < -12h), it's likely a wrap-around to the next day
	if (minutesFromStart < -12 * 60) {
		minutesFromStart += 24 * 60;
	}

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
	let totalMinutes = (hours * 60 + minutes + durationMins) % (24 * 60);
	if (totalMinutes < 0) totalMinutes += 24 * 60;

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

export function defaultReservationDate(timezone = UI_TIME_ZONE) {
	return getCurrentLocalDate(timezone);
}
