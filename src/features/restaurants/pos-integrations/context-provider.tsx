import { useSuspenseQuery } from "@tanstack/react-query";
import { createContext, type ReactNode, useContext } from "react";
import {
	type PosConfig,
	posConfigQueryOptions,
} from "@/server/api/pos-integrations";

interface PosIntegrationContextType {
	config: PosConfig;
	restaurantId: string;
	refreshConfig: () => Promise<void>;
}

const PosIntegrationContext = createContext<PosIntegrationContextType | null>(
	null,
);

export function usePosIntegrationContext() {
	const context = useContext(PosIntegrationContext);
	if (!context) {
		throw new Error(
			"usePosIntegrationContext must be used within a PosIntegrationProvider",
		);
	}
	return context;
}

interface PosIntegrationProviderProps {
	restaurantId: string;
	children: ReactNode;
}

export function PosIntegrationProvider({
	restaurantId,
	children,
}: PosIntegrationProviderProps) {
	const { data: config, refetch } = useSuspenseQuery(
		posConfigQueryOptions(restaurantId),
	);

	const refreshConfig = async () => {
		await refetch();
	};

	return (
		<PosIntegrationContext.Provider
			value={{ config, restaurantId, refreshConfig }}
		>
			{children}
		</PosIntegrationContext.Provider>
	);
}
