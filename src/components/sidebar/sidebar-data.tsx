import { Building2, LayoutDashboard, Ticket } from "lucide-react";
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
