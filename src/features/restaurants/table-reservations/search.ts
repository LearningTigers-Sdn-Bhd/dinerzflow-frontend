import { format } from "date-fns";
import { z } from "zod";

export const reservationSearchDefaults = {
	date: format(new Date(), "yyyy-MM-dd"),
	shift: "lunch" as const,
	time: undefined as string | undefined,
	drawer: "closed" as const,
	view: "grid" as const,
};

export const reservationSearchSchema = z.object({
	date: z.string().default(reservationSearchDefaults.date),
	section_id: z.string().optional(),
	shift: z
		.enum(["breakfast", "lunch", "dinner"])
		.default(reservationSearchDefaults.shift),
	time: z.string().optional(),
	drawer: z.enum(["open", "closed"]).default(reservationSearchDefaults.drawer),
	view: z.enum(["grid", "map"]).default(reservationSearchDefaults.view),
});

export type ReservationSearchValues = z.infer<typeof reservationSearchSchema>;
