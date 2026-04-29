import { z } from "zod";

const envSchema = z.object({
	PUBLIC_APP_URL: z.string().url().default("http://localhost:5173"),
	PUBLIC_API_BASE_URL: z.string().url().default("http://localhost:3000"),
	VITE_IMAGE_SERVICE_URL: z.string().url().default("http://localhost:3001"),
	VITE_IMAGE_SERVICE_KEY: z.string().min(1).default("yoursecretrandomkeyhere"),
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
});

export const env = envSchema.parse(process.env);

export type Env = z.infer<typeof envSchema>;
