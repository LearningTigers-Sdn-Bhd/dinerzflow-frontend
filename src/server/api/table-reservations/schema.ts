import { z } from "zod";

export const reservationSchema = z.object({
	id: z.number(),
	customer: z.object({
		id: z.number(),
		name: z.string(),
		public_id: z.string().uuid(),
	}),
	party_size: z.number(),
	start_time: z.string(),
	end_time: z.string(),
	status: z.enum([
		"pending",
		"confirmed",
		"cancelled",
		"moved",
		"seated",
		"cleared",
	]),
	notes: z.string().nullable(),
	tables: z.array(
		z.object({
			id: z.number(),
			table_number: z.string(),
			section_id: z.number(),
		}),
	),
	created_at: z.string(),
	updated_at: z.string(),
});

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const reservationFormSchema = z.object({
	customer_id: z.string().min(1, "Customer is required"),
	party_size: z.number().min(1, "Party size must be at least 1"),
	shift: z.enum(["breakfast", "lunch", "dinner"]),
	start_time: z
		.string()
		.min(1, "Start time is required")
		.regex(timeRegex, "Use HH:MM format"),
	end_time: z.string().regex(timeRegex, "Use HH:MM format").optional(),
	status: z.enum([
		"pending",
		"confirmed",
		"cancelled",
		"moved",
		"seated",
		"cleared",
	]),
	notes: z.string().optional(),
	table_ids: z.array(z.number()).min(1, "At least one table must be assigned"),
});

export type Reservation = z.infer<typeof reservationSchema>;
export type ReservationFormOutput = z.infer<typeof reservationFormSchema>;

// ── Reservation configuration (restaurant_features.config) ──────────────────

const reservationPeriodSchema = z.object({
	breakfast: z.number().int().positive().nullable().optional(),
	lunch: z.number().int().positive("Must be a positive number of minutes"),
	dinner: z.number().int().positive("Must be a positive number of minutes"),
});

const reservationShiftBoundariesSchema = z.object({
	breakfast_end_hour: z.string().optional().nullable(),
	lunch_start_hour: z
		.string()
		.regex(/^\d{2}:\d{2}$/, "Must be in HH:MM format"),
	lunch_end_hour: z.string().regex(/^\d{2}:\d{2}$/, "Must be in HH:MM format"),
	dinner_start_hour: z
		.string()
		.regex(/^\d{2}:\d{2}$/, "Must be in HH:MM format"),
	dinner_end_hour: z.string().optional().nullable(),
});

export const reservationConfigFormSchema = z.object({
	open_hour: z.string().regex(/^\d{2}:\d{2}$/, "Must be in HH:MM format"),
	close_hour: z.string().regex(/^\d{2}:\d{2}$/, "Must be in HH:MM format"),
	period: reservationPeriodSchema,
	shift_boundaries: reservationShiftBoundariesSchema,
	/** UI-only: controls whether breakfast fields are shown and sent. */
	breakfast_enabled: z.boolean(),
});

export type ReservationConfigFormValues = z.input<
	typeof reservationConfigFormSchema
>;
export type ReservationConfigFormOutput = z.output<
	typeof reservationConfigFormSchema
>;

/**
 * Typed view of the jsonb config stored in restaurant_features.config
 * for the table_reservation feature.
 */
export type ReservationFeatureConfig = {
	open_hour?: string | null;
	close_hour?: string | null;
	period?: {
		breakfast?: number | null;
		lunch?: number | null;
		dinner?: number | null;
	};
	shift_boundaries?: {
		breakfast_end_hour?: string | null;
		lunch_start_hour?: string | null;
		lunch_end_hour?: string | null;
		dinner_start_hour?: string | null;
		dinner_end_hour?: string | null;
	};
};
