const MYT_OFFSET_HOURS = 8;
const MYT_OFFSET_MILLISECONDS = MYT_OFFSET_HOURS * 60 * 60 * 1000;

export const UI_TIME_ZONE = "Asia/Kuala_Lumpur";

type DateInput = string | number | Date;

const partsFormatter = new Intl.DateTimeFormat("en-GB", {
	timeZone: UI_TIME_ZONE,
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hour12: false,
});

const monthShortFormatter = new Intl.DateTimeFormat("en-GB", {
	timeZone: UI_TIME_ZONE,
	month: "short",
});

function toDate(value: DateInput): Date | null {
	const parsed = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(parsed.getTime())) return null;
	return parsed;
}

function mytParts(value: DateInput) {
	const parsed = toDate(value);
	if (!parsed) return null;

	const values: Record<string, string> = {};
	for (const part of partsFormatter.formatToParts(parsed)) {
		if (part.type !== "literal") values[part.type] = part.value;
	}

	return {
		year: values.year,
		month: values.month,
		day: values.day,
		hour: values.hour,
		minute: values.minute,
		second: values.second,
		monthShort: monthShortFormatter.format(parsed),
	};
}

export function toMytDateOnly(now: DateInput = new Date()): string {
	const parts = mytParts(now);
	if (!parts) return "";
	return `${parts.year}-${parts.month}-${parts.day}`;
}

export function addDaysMyt(date: string, days: number): string {
	const anchor = mytDateTimeLocalToUtcIso(`${date}T12:00:00`);
	if (!anchor) return date;
	return toMytDateOnly(
		new Date(new Date(anchor).getTime() + days * 86_400_000),
	);
}

export function mytDateOnlyToDate(date: string): Date {
	const midnightUtc = mytDateTimeLocalToUtcIso(`${date}T00:00:00`);
	if (!midnightUtc) return new Date();
	return new Date(midnightUtc);
}

export function formatUtcToMyt(
	value: DateInput,
	pattern = "yyyy-MM-dd HH:mm",
): string {
	const parts = mytParts(value);
	if (!parts) return "";

	return pattern
		.replaceAll("yyyy", parts.year)
		.replaceAll("MMM", parts.monthShort)
		.replaceAll("MM", parts.month)
		.replaceAll("dd", parts.day)
		.replaceAll("HH", parts.hour)
		.replaceAll("mm", parts.minute)
		.replaceAll("ss", parts.second);
}

export function mytDateTimeLocalToUtcIso(value?: string | null): string | null {
	if (!value) return null;

	const match = value.match(
		/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/,
	);
	if (!match) return null;

	const [, year, month, day, hour, minute, second = "00"] = match;
	const utcMillis =
		Date.UTC(
			Number(year),
			Number(month) - 1,
			Number(day),
			Number(hour),
			Number(minute),
			Number(second),
		) - MYT_OFFSET_MILLISECONDS;

	return new Date(utcMillis).toISOString();
}

export function utcIsoToMytDateTimeLocal(value?: string | null): string {
	if (!value) return "";
	const parts = mytParts(value);
	if (!parts) return "";
	return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}
