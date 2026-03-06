import { z } from "zod";

export const sectionSchema = z.object({
	id: z.number(),
	public_id: z.string().uuid(),
	name: z.string().min(1, "Name is required"),
	width: z.number().int().positive(),
	height: z.number().int().positive(),
	tables_count: z.number().optional(),
	created_at: z.string(),
	updated_at: z.string(),
});

export const tableSchema = z.object({
	id: z.number(),
	section_id: z.number(),
	table_number: z.string().min(1, "Table number is required"),
	capacity: z.number().min(1, "Capacity must be at least 1"),
	shape: z.enum(["small", "long", "circle"]),
	pos_x: z.number(),
	pos_y: z.number(),
	maintenance_status: z.boolean(),
	status: z
		.enum(["available", "reserved", "occupied", "maintenance"])
		.optional(),
	active_reservations: z
		.array(
			z.object({
				id: z.number(),
				start_time: z.string(),
				end_time: z.string(),
				status: z.string(),
			}),
		)
		.optional(),
	created_at: z.string(),
	updated_at: z.string(),
});

export const sectionFormSchema = z.object({
	name: z.string().min(1, "Name is required"),
	width: z.coerce.number().int().min(100, "Width must be at least 100px"),
	height: z.coerce.number().int().min(100, "Height must be at least 100px"),
});

export const tableFormSchema = z.object({
	table_number: z.string().min(1, "Table number is required"),
	capacity: z.coerce.number().min(1, "Capacity must be at least 1"),
	shape: z.enum(["small", "long", "circle"]),
	maintenance_status: z.boolean().default(false),
	pos_x: z.number().optional().default(100),
	pos_y: z.number().optional().default(100),
});

export type Section = z.infer<typeof sectionSchema>;
export type Table = z.infer<typeof tableSchema>;
export type SectionFormOutput = z.infer<typeof sectionFormSchema>;
export type TableFormOutput = z.infer<typeof tableFormSchema>;
