import { createFeatureContext } from "@/lib/create-feature-context";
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

export const [useRestaurantsActions, RestaurantsActionsProvider] =
	createFeatureContext<RestaurantsActionsContextValue>("RestaurantsActions");
