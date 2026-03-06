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

export const reservationFormSchema = z.object({
	customer_id: z.string().min(1, "Customer is required"),
	party_size: z.coerce.number().min(1, "Party size must be at least 1"),
	start_time: z.string().min(1, "Start time is required"),
	end_time: z.string().min(1, "End time is required"),
	status: z
		.enum(["pending", "confirmed", "cancelled", "moved", "seated", "cleared"])
		.default("pending"),
	notes: z.string().optional(),
	table_ids: z.array(z.number()).min(1, "At least one table must be assigned"),
});

export type Reservation = z.infer<typeof reservationSchema>;
export type ReservationFormOutput = z.infer<typeof reservationFormSchema>;
