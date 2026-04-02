import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { formatUtcToMyt } from "@/lib/datetime";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	type RestaurantActionHandlers,
	RestaurantActionMenu,
} from "./action-menu";

export const getRestaurantColumns = (
	isSystemStaff: boolean,
	actions: RestaurantActionHandlers,
): ColumnDef<Restaurant>[] => {
	const columns: ColumnDef<Restaurant>[] = [
		{
			accessorKey: "name",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Name" />
			),
			cell: ({ row }) => (
				<div className="font-medium">{row.getValue("name")}</div>
			),
		},
	];

	if (isSystemStaff) {
		columns.push({
			accessorKey: "status",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Visibility" />
			),
			cell: ({ row }) => {
				const isArchived = row.original.deleted_at !== null;
				return (
					<Badge variant={isArchived ? "outline" : "default"}>
						{isArchived ? "Archived" : "Visible"}
					</Badge>
				);
			},
		});

		columns.push({
			accessorKey: "payment_status",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Payment" />
			),
			cell: ({ row }) => {
				const isPaid = row.getValue("payment_status") as boolean;
				return (
					<Badge variant={isPaid ? "default" : "secondary"}>
						{isPaid ? "Paid" : "Unpaid"}
					</Badge>
				);
			},
		});
	}

	columns.push(
		{
			accessorKey: "active_status",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Activity" />
			),
			cell: ({ row }) => {
				const isActive = row.getValue("active_status") as boolean;
				return (
					<Badge variant={isActive ? "default" : "secondary"}>
						{isActive ? "Active" : "Inactive"}
					</Badge>
				);
			},
		},
		{
			accessorKey: "created_at",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Created" />
			),
			cell: ({ row }) =>
				formatUtcToMyt(row.getValue("created_at"), "MMM dd, yyyy"),
		},
	);

	if (isSystemStaff) {
		columns.push({
			id: "actions",
			cell: ({ row }) => (
				<RestaurantActionMenu restaurant={row.original} actions={actions} />
			),
			meta: { sticky: "right" },
		});
	}

	return columns;
};
