import { z } from "zod";
import { getCurrentLocalDate, UI_TIME_ZONE } from "@/lib/datetime";

export const reservationSearchDefaults = {
	date: getCurrentLocalDate(UI_TIME_ZONE),
	shift: "lunch" as const,
	view: "timeline" as const,
};

export const reservationStripDefaults = {
	shift: reservationSearchDefaults.shift,
	view: reservationSearchDefaults.view,
};

export const reservationSearchSchema = z.object({
	date: z.string().default(reservationSearchDefaults.date),
	section_id: z.string().optional(),
	shift: z
		.enum(["breakfast", "lunch", "dinner"])
		.default(reservationSearchDefaults.shift),
	view: z.enum(["timeline", "map"]).default(reservationSearchDefaults.view),
});

export type ReservationSearchValues = z.infer<typeof reservationSearchSchema>;
