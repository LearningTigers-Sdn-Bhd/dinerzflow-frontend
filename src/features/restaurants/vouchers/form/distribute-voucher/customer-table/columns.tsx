import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import {
	getCustomerArchivedBadgeMeta,
	getCustomerGenderBadgeMeta,
} from "@/features/restaurants/customers/lib/customer-badges";
import type { Customer } from "@/server/api/customers/schema";

/**
 * Returns column definitions for the customer picker table.
 *
 * @param ownershipMap - Maps customer public_id → array of voucher codes the
 *   customer already owns from the current selection. Used to render inline
 *   ownership badge chips under the customer's name.
 */
export function buildCustomerColumns(
	ownershipMap: Map<string, string[]>,
): ColumnDef<Customer>[] {
	return [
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
			id: "owns",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Has Vouchers" />
			),
			cell: ({ row }) => {
				const owned = ownershipMap.get(row.original.public_id) ?? [];
				if (owned.length === 0)
					return (
						<span className="text-muted-foreground italic text-xs">—</span>
					);
				return (
					<div className="flex flex-wrap gap-1">
						{owned.map((code) => (
							<Badge
								key={code}
								variant="destructive"
								className="font-mono text-xs px-1.5 py-0"
							>
								{code}
							</Badge>
						))}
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
				const genderBadge = getCustomerGenderBadgeMeta(row.original.gender);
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
			accessorKey: "status",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Status" />
			),
			cell: ({ row }) => {
				const isArchived = row.original.deleted_at !== null;
				const statusBadge = getCustomerArchivedBadgeMeta(isArchived);
				return <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>;
			},
		},
	];
}
