import { createFeatureContext } from "@/lib/create-feature-context";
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

export const [useOverviewContext, OverviewProvider] =
	createFeatureContext<OverviewContextValue>("Overview");
