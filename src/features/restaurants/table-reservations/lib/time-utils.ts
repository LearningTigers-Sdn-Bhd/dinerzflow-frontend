import {
	addMinutes,
	differenceInMinutes,
	format,
	isAfter,
	isBefore,
	isEqual,
	parse,
	parseISO,
	set,
} from "date-fns";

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
 * Calculates the visual width of a reservation bar based on its duration.
 * Unit: 1 minute = (slotWidth / 15) pixels.
 */
export function getReservationWidth(
	startTime: string | Date,
	endTime: string | Date,
	slotWidth: number,
) {
	const start = typeof startTime === "string" ? parseISO(startTime) : startTime;
	const end = typeof endTime === "string" ? parseISO(endTime) : endTime;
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
	const start = typeof startTime === "string" ? parseISO(startTime) : startTime;
	const [shiftHour, shiftMinute] = shiftStart.split(":").map(Number);
	// Anchor shift start to the same calendar date as `start` using explicit
	// field assignment — avoids timezone drift from startOfDay(utcDate).
	const shiftBegin = set(start, {
		hours: shiftHour,
		minutes: shiftMinute,
		seconds: 0,
		milliseconds: 0,
	});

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
