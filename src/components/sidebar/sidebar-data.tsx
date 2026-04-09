import { Building2, LayoutDashboard, Ticket, UsersRound } from "lucide-react";
import type { NavMainItem } from "./nav-main";

export type AppRole = "member" | "super_admin" | "admin" | "organizer";

export type NavMainItemWithRoles = NavMainItem & {
	roles?: AppRole[];
};

export const navMainItems: NavMainItemWithRoles[] = [
	{
		title: "Dashboard",
		url: "/dashboard",
		icon: LayoutDashboard,
	},
	{
		title: "Restaurants",
		url: "/restaurants",
		icon: Building2,
		roles: ["super_admin", "admin", "organizer", "member"],
	},
	{
		title: "Scan Vouchers",
		url: "/vouchers",
		icon: Ticket,
		roles: ["super_admin", "admin", "organizer", "member"],
	},
];

export const mobilePrimaryItems = navMainItems;

export const toolsNavItems: NavMainItemWithRoles[] = [
	{
		title: "Manage Users",
		url: "/manage-user",
		icon: UsersRound,
		roles: ["super_admin", "admin"],
	},
];

export function mapAppRole(role: string): AppRole | null {
	if (
		role === "member" ||
		role === "super_admin" ||
		role === "admin" ||
		role === "organizer"
	) {
		return role;
	}

	return null;
}

export function filterNavItemsByAccess(
	items: NavMainItemWithRoles[],
	userRole: AppRole | null,
	hasEligibleRestaurant: boolean,
) {
	return items.filter((item) => {
		if (item.url === "/vouchers" && !hasEligibleRestaurant) {
			return false;
		}

		if (!item.roles) {
			return true;
		}

		if (!userRole) {
			return false;
		}

		return item.roles.includes(userRole);
	});
}
