import { createContext, type ReactNode, useContext } from "react";
import type { Restaurant } from "@/server/api/restaurants/schema";

export type OverviewPermissions = {
	canEditRestaurant: boolean;
};

export type OverviewContextValue = {
	openEditModal: (restaurant: Restaurant) => void;
	openArchiveConfirm: (restaurant: Restaurant) => void;
	openRestoreConfirm: (restaurant: Restaurant) => void;
	openForceDeleteConfirm: (restaurant: Restaurant) => void;
	permissions: OverviewPermissions;
};

const OverviewContext = createContext<OverviewContextValue | null>(null);

export function OverviewProvider({
	value,
	children,
}: {
	value: OverviewContextValue;
	children: ReactNode;
}) {
	return (
		<OverviewContext.Provider value={value}>
			{children}
		</OverviewContext.Provider>
	);
}

export function useOverviewContext() {
	const context = useContext(OverviewContext);

	if (!context) {
		throw new Error("useOverviewContext must be used within OverviewProvider");
	}

	return context;
}
