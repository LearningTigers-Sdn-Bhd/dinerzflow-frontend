import type { ApiKey } from "@/server/api/api-keys/schema";

export type ApiKeyActionHandlers = {
	onReveal: (apiKey: ApiKey) => void;
	onDelete: (apiKey: ApiKey) => void;
};
