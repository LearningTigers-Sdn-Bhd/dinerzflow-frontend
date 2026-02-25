import { Shield, ShieldAlert, ShieldCheck, User } from "lucide-react";
import type { DataTableConfig } from "@/components/data-table";
import type { PremiseMember } from "@/server/api/premise-team/schema";
import { isTeamFilterDirty } from "../hooks/is-team-filter-dirty";

export const premiseTeamTableConfig: DataTableConfig<PremiseMember> = {
	search: {
		columnId: "name",
		placeholder: "Search team members...",
	},
	filters: [
		{
			columnId: "role",
			title: "Role",
			variant: "single",
			options: [
				{ label: "Owner", value: "owner", icon: ShieldAlert },
				{ label: "Admin", value: "admin", icon: ShieldCheck },
				{ label: "Member", value: "member", icon: User },
				{ label: "All", value: "all", icon: Shield },
			],
		},
	],
	sorts: [
		{ columnId: "created_at", label: "Date Joined" },
		{ columnId: "name", label: "Name" },
	],
	isFiltered: isTeamFilterDirty,
	empty: {
		title: "No team members found",
		description: "This premise doesn't have any team members assigned yet.",
	},
};
