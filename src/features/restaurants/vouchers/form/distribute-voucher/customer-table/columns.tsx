import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import type { Customer } from "@/server/api/customers/schema";

const genderLabels: Record<string, string> = {
	male: "Male",
	female: "Female",
	other: "Other",
};

const genderVariants: Record<string, "default" | "secondary" | "outline"> = {
	male: "default",
	female: "secondary",
	other: "outline",
};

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
				<DataTableColumnHeader column={column} title="Name" />
			),
			cell: ({ row }) => (
				<span className="font-medium text-sm">{row.original.name}</span>
			),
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
								variant="secondary"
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
			accessorKey: "phone",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Phone" />
			),
			cell: ({ row }) => {
				const phone = row.original.phone;
				return phone ? (
					<span className="text-sm font-mono">{phone}</span>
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
				if (!gender)
					return (
						<span className="text-muted-foreground italic text-xs">—</span>
					);
				return (
					<Badge variant={genderVariants[gender] ?? "outline"}>
						{genderLabels[gender]}
					</Badge>
				);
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
					<span className="text-muted-foreground italic text-xs">—</span>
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
				return (
					<Badge variant={isArchived ? "outline" : "default"}>
						{isArchived ? "Archived" : "Active"}
					</Badge>
				);
			},
		},
	];
}
