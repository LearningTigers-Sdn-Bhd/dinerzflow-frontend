import { createContext, type ReactNode, useContext } from "react";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";

export type RestaurantTeamPermissions = {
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

const RestaurantTeamContext = createContext<RestaurantTeamContextValue | null>(
	null,
);

export function RestaurantTeamProvider({
	value,
	children,
}: {
	value: RestaurantTeamContextValue;
	children: ReactNode;
}) {
	return (
		<RestaurantTeamContext.Provider value={value}>
			{children}
		</RestaurantTeamContext.Provider>
	);
}

export function useRestaurantTeamContext() {
	const context = useContext(RestaurantTeamContext);

	if (!context) {
		throw new Error(
			"useRestaurantTeamContext must be used within RestaurantTeamProvider",
		);
	}

	return context;
}
