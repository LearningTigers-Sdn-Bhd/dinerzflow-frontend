import {
	Building2,
	LayoutDashboard,
	Store,
	Ticket,
	UsersRound,
} from "lucide-react";
import { enterFullscreen } from "@/features/restaurants/pos/use-fullscreen";
import type { PermissionKey } from "@/server/api/permissions/schema";
import type { NavMainItem } from "./nav-main";

export type NavMainItemWithPermissions = NavMainItem & {
	permission?: PermissionKey;
};

export const navMainItems: NavMainItemWithPermissions[] = [
	{
		title: "Dashboard",
		url: "/dashboard",
		icon: LayoutDashboard,
	},
	{
		title: "Restaurants",
		url: "/restaurants",
		icon: Building2,
	},
	{
		title: "POS",
		url: "/pos",
		icon: Store,
		onClick: enterFullscreen,
	},
	{
		title: "Scan Vouchers",
		url: "/vouchers",
		icon: Ticket,
	},
];

export const mobilePrimaryItems = navMainItems;

export const toolsNavItems: NavMainItemWithPermissions[] = [
	{
		title: "Manage Users",
		url: "/manage-user",
		icon: UsersRound,
		permission: "system:manage_users",
	},
];

export function filterNavItemsByAccess(
	items: NavMainItemWithPermissions[],
	hasPermission: (p: PermissionKey) => boolean,
	hasEligibleRestaurant: boolean,
	hasPos: boolean,
) {
	return items.filter((item) => {
		if (item.url === "/vouchers" && !hasEligibleRestaurant) {
			return false;
		}

		if (item.url === "/pos" && !hasPos) {
			return false;
		}

		if (!item.permission) {
			return true;
		}

		return hasPermission(item.permission);
	});
}
