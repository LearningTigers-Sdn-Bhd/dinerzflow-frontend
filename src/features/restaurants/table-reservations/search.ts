import { format } from "date-fns";
import { z } from "zod";

export const reservationSearchDefaults = {
	date: format(new Date(), "yyyy-MM-dd"),
	shift: "lunch" as const,
	drawer: "closed" as const,
	view: "timeline" as const,
};

export const reservationStripDefaults = {
	shift: reservationSearchDefaults.shift,
	drawer: reservationSearchDefaults.drawer,
	view: reservationSearchDefaults.view,
};

export const reservationSearchSchema = z.object({
	date: z.string().default(reservationSearchDefaults.date),
	section_id: z.string().optional(),
	shift: z
		.enum(["breakfast", "lunch", "dinner"])
		.default(reservationSearchDefaults.shift),
	drawer: z.enum(["open", "closed"]).default(reservationSearchDefaults.drawer),
	view: z.enum(["timeline", "map"]).default(reservationSearchDefaults.view),
});

export type ReservationSearchValues = z.infer<typeof reservationSearchSchema>;
