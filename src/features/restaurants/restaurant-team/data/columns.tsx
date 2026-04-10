import type { ColumnDef } from "@tanstack/react-table";
import {
	DataTableColumnHeader,
	DataTableTimestampCell,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
import { getTeamRoleBadgeMeta } from "../lib/team-badges";
import {
	type RestaurantMemberActionHandlers,
	RestaurantMemberActionMenu,
} from "./action-menu";

export const getRestaurantTeamColumns = (
	canManageMember: (member: RestaurantMember) => boolean,
	actions: RestaurantMemberActionHandlers,
): ColumnDef<RestaurantMember>[] => [
	{
		id: "name",
		accessorFn: (row) => row.user_details.name,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span className="font-medium">{row.original.user_details.name}</span>
				<span className="text-muted-foreground text-xs">
					{row.original.user_details.email}
				</span>
			</div>
		),
	},
	{
		accessorKey: "role",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Role" />
		),
		cell: ({ row }) => {
			const role = row.getValue("role") as string;
			const roleBadge = getTeamRoleBadgeMeta(
				row.original.role as RestaurantMember["role"],
			);
			return (
				<Badge variant={roleBadge.variant} className="capitalize">
					{roleBadge.label || role}
				</Badge>
			);
		},
	},
	{
		accessorKey: "created_at",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Joined" />
		),
		cell: ({ row }) => (
			<DataTableTimestampCell value={row.getValue("created_at") as string} />
		),
	},
	{
		id: "actions",
		cell: ({ row }) => (
			<RestaurantMemberActionMenu
				member={row.original}
				canManage={canManageMember(row.original)}
				actions={actions}
			/>
		),
		meta: { sticky: "right" },
	},
];
