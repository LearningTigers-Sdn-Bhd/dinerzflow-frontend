import { z } from "zod";

const envSchema = z.object({
	PUBLIC_API_BASE_URL: z.string().url().default("http://localhost:3000"),
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
