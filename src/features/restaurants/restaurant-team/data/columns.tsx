import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { formatUtcToMyt } from "@/lib/datetime";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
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
				<span className="text-xs text-muted-foreground">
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
			return (
				<Badge
					variant={
						role === "owner"
							? "default"
							: role === "admin"
								? "secondary"
								: "outline"
					}
					className="capitalize"
				>
					{role === "member" ? "Member" : role}
				</Badge>
			);
		},
	},
	{
		accessorKey: "created_at",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Joined" />
		),
		cell: ({ row }) =>
			formatUtcToMyt(row.getValue("created_at"), "MMM dd, yyyy"),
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
