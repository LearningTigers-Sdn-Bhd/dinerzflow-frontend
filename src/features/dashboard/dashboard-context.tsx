import { createFeatureContext } from "@/lib/create-feature-context";

export type DashboardPermissions = {
	canViewApiKeys: boolean;
};

export type DashboardContextValue = {
	permissions: DashboardPermissions;
	openProfile: () => void;
	openApiKeys: () => void;
	openRestaurant: (publicId: string) => void;
};

export const [useDashboardContext, DashboardProvider] =
	createFeatureContext<DashboardContextValue>("Dashboard");
