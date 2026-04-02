import { DateTime } from "luxon";

export const UI_TIME_ZONE = "Asia/Kuala_Lumpur";

type DateInput = string | number | Date;

function toDateTime(value: DateInput): DateTime | null {
	if (value instanceof Date) {
		const dt = DateTime.fromJSDate(value);
		return dt.isValid ? dt : null;
	}

	if (typeof value === "number") {
		const dt = DateTime.fromMillis(value);
		return dt.isValid ? dt : null;
	}

	const iso = DateTime.fromISO(value, { zone: "utc" });
	if (iso.isValid) return iso;

	const rfc = DateTime.fromRFC2822(value, { zone: "utc" });
	if (rfc.isValid) return rfc;

	const sql = DateTime.fromSQL(value, { zone: "utc" });
	return sql.isValid ? sql : null;
}

export function formatToLocal(
	utc: DateInput,
	zone: string,
	format = "yyyy-MM-dd HH:mm",
): string {
	const dt = toDateTime(utc);
	if (!dt) return "";

	return dt.setZone(zone).toFormat(format);
}

export function localToUtcIso(
	localDateTime?: string | null,
	zone = UI_TIME_ZONE,
): string | null {
	if (!localDateTime) return null;

	const local = DateTime.fromFormat(localDateTime, "yyyy-MM-dd'T'HH:mm:ss", {
		zone,
	});
	if (local.isValid) return local.toUTC().toISO();

	const localNoSeconds = DateTime.fromFormat(
		localDateTime,
		"yyyy-MM-dd'T'HH:mm",
		{
			zone,
		},
	);
	if (!localNoSeconds.isValid) return null;

	return localNoSeconds.toUTC().toISO();
}

export function getCurrentLocalDate(zone = UI_TIME_ZONE): string {
	return DateTime.now().setZone(zone).toFormat("yyyy-MM-dd");
}

export function addDaysInZone(date: string, days: number, zone = UI_TIME_ZONE) {
	const local = DateTime.fromFormat(date, "yyyy-MM-dd", { zone });
	if (!local.isValid) return date;

	return local.plus({ days }).toFormat("yyyy-MM-dd");
}

export function dateOnlyToDateInZone(date: string, zone = UI_TIME_ZONE): Date {
	const local = DateTime.fromFormat(date, "yyyy-MM-dd", { zone });
	if (!local.isValid) return new Date();

	return local.startOf("day").toUTC().toJSDate();
}

export function formatDateOnlyInZone(
	date: string,
	zone = UI_TIME_ZONE,
	format = "yyyy-MM-dd",
) {
	const local = DateTime.fromFormat(date, "yyyy-MM-dd", { zone });
	if (!local.isValid) return "";

	return local.toFormat(format);
}

export function utcIsoToLocalDateTime(
	value?: string | null,
	zone = UI_TIME_ZONE,
): string {
	if (!value) return "";
	return formatToLocal(value, zone, "yyyy-MM-dd'T'HH:mm");
}

export function toMytDateOnly(now: DateInput = new Date()): string {
	return formatToLocal(now, UI_TIME_ZONE, "yyyy-MM-dd");
}

export function addDaysMyt(date: string, days: number): string {
	return addDaysInZone(date, days, UI_TIME_ZONE);
}

export function mytDateOnlyToDate(date: string): Date {
	return dateOnlyToDateInZone(date, UI_TIME_ZONE);
}

export function formatUtcToMyt(
	value: DateInput,
	pattern = "yyyy-MM-dd HH:mm",
): string {
	return formatToLocal(value, UI_TIME_ZONE, pattern);
}

export function mytDateTimeLocalToUtcIso(value?: string | null): string | null {
	return localToUtcIso(value, UI_TIME_ZONE);
}

export function utcIsoToMytDateTimeLocal(value?: string | null): string {
	return utcIsoToLocalDateTime(value, UI_TIME_ZONE);
}
