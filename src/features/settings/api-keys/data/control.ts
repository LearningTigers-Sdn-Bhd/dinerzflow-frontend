import type { DataTableConfig } from "@/components/data-table";
import type { ApiKey } from "@/server/api/api-keys/schema";

export const apiKeysTableConfig: Partial<DataTableConfig<ApiKey>> = {
	empty: {
		title: "No API keys found",
		description:
			"Create your first API key to start integrating with DinerzFlow.",
	},
	search: {
		columnId: "name",
		placeholder: "Search API keys...",
	},
};
