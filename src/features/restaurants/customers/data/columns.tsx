import type { ColumnDef } from "@tanstack/react-table";
import {
	DataTableColumnHeader,
	DataTableTimestampCell,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import type { Customer } from "@/server/api/customers/schema";
import {
	getCustomerArchivedBadgeMeta,
	getCustomerGenderBadgeMeta,
	getCustomerReviewBadgeMeta,
} from "../lib/customer-badges";
import { type CustomerActionHandlers, CustomerActionMenu } from "./action-menu";

export const getCustomerColumns = (
	permissions: {
		canEditCustomers: boolean;
		canArchiveCustomers: boolean;
		canForceDeleteCustomers: boolean;
	},
	actions: CustomerActionHandlers,
): ColumnDef<Customer>[] => {
	const columns: ColumnDef<Customer>[] = [
		{
			accessorKey: "name",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Customer" />
			),
			cell: ({ row }) => {
				const phone = row.original.phone;
				return (
					<div className="min-w-0">
						<span className="font-medium truncate block">
							{row.original.name}
						</span>
						{phone ? (
							<span className="text-xs text-muted-foreground font-mono truncate block">
								{phone}
							</span>
						) : null}
					</div>
				);
			},
		},
		{
			accessorKey: "email",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Email" />
			),
			cell: ({ row }) => {
				const email = row.original.email;
				return email ? (
					<span className="text-sm">{email}</span>
				) : (
					<span className="text-muted-foreground italic text-xs">—</span>
				);
			},
		},
		{
			accessorKey: "gender",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Gender" />
			),
			cell: ({ row }) => {
				const gender = row.original.gender;
				const genderBadge = getCustomerGenderBadgeMeta(gender);
				return <Badge variant={genderBadge.variant}>{genderBadge.label}</Badge>;
			},
		},
		{
			accessorKey: "age",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Age" />
			),
			cell: ({ row }) => {
				const age = row.original.age;
				return age !== null && age !== undefined ? (
					<span className="text-sm">{age}</span>
				) : (
					<span className="text-muted-foreground italic text-xs">Not Set</span>
				);
			},
		},
		{
			accessorKey: "is_completed_review",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Restaurant Review" />
			),
			cell: ({ row }) => {
				const reviewBadge = getCustomerReviewBadgeMeta(
					row.original.is_completed_review,
				);

				return <Badge variant={reviewBadge.variant}>{reviewBadge.label}</Badge>;
			},
		},
	];

	if (permissions.canArchiveCustomers) {
		columns.push({
			accessorKey: "status",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Status" />
			),
			cell: ({ row }) => {
				const isArchived = row.original.deleted_at !== null;
				const statusBadge = getCustomerArchivedBadgeMeta(isArchived);

				return <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>;
			},
		});
	}

	columns.push(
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
				<CustomerActionMenu
					customer={row.original}
					permissions={permissions}
					actions={actions}
				/>
			),
			meta: { sticky: "right" },
		},
	);

	return columns;
};
