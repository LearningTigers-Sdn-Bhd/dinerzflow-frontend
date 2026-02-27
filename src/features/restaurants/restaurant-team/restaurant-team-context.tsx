import { createFeatureContext } from "@/lib/create-feature-context";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";

export type RestaurantTeamPermissions = {
	isSystemStaff: boolean;
	canAssignMember: boolean;
	canCreateMember: boolean;
	canManageMember: (member: RestaurantMember) => boolean;
};

export type RestaurantTeamContextValue = {
	openAddModal: () => void;
	openCreateMemberModal: () => void;
	openEditModal: (member: RestaurantMember) => void;
	openRemoveConfirm: (member: RestaurantMember) => void;
	permissions: RestaurantTeamPermissions;
};

export const [useRestaurantTeamContext, RestaurantTeamProvider] =
	createFeatureContext<RestaurantTeamContextValue>("RestaurantTeam");
