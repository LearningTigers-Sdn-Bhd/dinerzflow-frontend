import type { BadgeMeta } from "@/lib/badge-variants";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";

const teamRoleBadgeMap: Record<RestaurantMember["role"], BadgeMeta> = {
	owner: { label: "Owner", variant: "success" },
	admin: { label: "Admin", variant: "info" },
	member: { label: "Member", variant: "warning" },
};

export function getTeamRoleBadgeMeta(
	role: RestaurantMember["role"],
): BadgeMeta {
	return teamRoleBadgeMap[role] ?? teamRoleBadgeMap.member;
}
