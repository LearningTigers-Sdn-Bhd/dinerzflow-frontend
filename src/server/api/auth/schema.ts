import { z } from "zod";

export const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
});

export type LoginPayload = z.infer<typeof loginSchema>;

export const registerSchema = z
	.object({
		email: z.string().email(),
		password: z.string().min(6),
		password_confirmation: z.string().min(6),
		name: z.string().min(2),
	})
	.refine((data) => data.password === data.password_confirmation, {
		message: "Passwords don't match",
		path: ["password_confirmation"],
	});

export type RegisterPayload = z.infer<typeof registerSchema>;
