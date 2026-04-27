import { createFeatureContext } from "@/lib/create-feature-context";
import type { Restaurant } from "@/server/api/restaurants/schema";

export type OverviewPermissions = {
	canEditRestaurant: boolean;
	canViewWebhookIntegrations: boolean;
};

export type OverviewContextValue = {
	openEditModal: (restaurant: Restaurant) => void;
	openArchiveConfirm: (restaurant: Restaurant) => void;
	openRestoreConfirm: (restaurant: Restaurant) => void;
	openForceDeleteConfirm: (restaurant: Restaurant) => void;
	openCreateVoucherModal: (restaurant: Restaurant) => void;
	openCreateCustomerModal: (restaurant: Restaurant) => void;
	openCreateMemberModal: (restaurant: Restaurant) => void;
	openDetailsModal: (restaurant: Restaurant) => void;
	permissions: OverviewPermissions;
};

export const [useOverviewContext, OverviewProvider] =
	createFeatureContext<OverviewContextValue>("Overview");
