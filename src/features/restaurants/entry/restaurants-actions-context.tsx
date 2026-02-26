import { createContext, type ReactNode, useContext } from "react";
import type { Restaurant } from "@/server/api/restaurants/schema";

export type RestaurantsPermissions = {
	isSystemStaff: boolean;
};

export type RestaurantsActionsContextValue = {
	openCreateModal: () => void;
	openEditModal: (restaurant: Restaurant) => void;
	openArchiveConfirm: (restaurant: Restaurant) => void;
	openRestoreConfirm: (restaurant: Restaurant) => void;
	openForceDeleteConfirm: (restaurant: Restaurant) => void;
	openBulkArchiveConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkRestoreConfirm: (ids: string[], onSuccess?: () => void) => void;
	openBulkForceDeleteConfirm: (ids: string[], onSuccess?: () => void) => void;
	permissions: RestaurantsPermissions;
};

const RestaurantsActionsContext =
	createContext<RestaurantsActionsContextValue | null>(null);

export function RestaurantsActionsProvider({
	value,
	children,
}: {
	value: RestaurantsActionsContextValue;
	children: ReactNode;
}) {
	return (
		<RestaurantsActionsContext.Provider value={value}>
			{children}
		</RestaurantsActionsContext.Provider>
	);
}

export function useRestaurantsActions() {
	const context = useContext(RestaurantsActionsContext);

	if (!context) {
		throw new Error(
			"useRestaurantsActions must be used within RestaurantsActionsProvider",
		);
	}

	return context;
}
