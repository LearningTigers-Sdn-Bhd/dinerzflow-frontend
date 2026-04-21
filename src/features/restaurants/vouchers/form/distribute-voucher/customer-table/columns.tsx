import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import {
	getCustomerArchivedBadgeMeta,
	getCustomerGenderBadgeMeta,
} from "@/features/restaurants/customers/lib/customer-badges";
import { formatDateOnlyInZone } from "@/lib/datetime";
import type { Customer } from "@/server/api/customers/schema";
import type { CustomLabel } from "@/server/api/restaurants/schema";

/**
 * Returns column definitions for the customer picker table.
 *
 * @param ownershipMap - Maps customer public_id → array of voucher codes the
 *   customer already owns from the current selection. Used to render inline
 *   ownership badge chips under the customer's name.
 * @param customLabels - Array of restaurant custom labels to dynamically append.
 */
export function buildCustomerColumns(
	ownershipMap: Map<string, string[]>,
	customLabels?: CustomLabel[],
): ColumnDef<Customer>[] {
	const columns: ColumnDef<Customer>[] = [
		{
			accessorKey: "name",
			meta: { title: "Name" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Customer" />
			),
			cell: ({ row }) => {
				const phone = row.original.phone;
				return (
					<div className="min-w-0">
						<span className="block truncate font-medium">
							{row.original.name}
						</span>
						{phone ? (
							<span className="block truncate font-mono text-muted-foreground text-xs">
								{phone}
							</span>
						) : null}
					</div>
				);
			},
		},
		{
			id: "owns",
			meta: { title: "Has Vouchers" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Has Vouchers" />
			),
			cell: ({ row }) => {
				const owned = ownershipMap.get(row.original.public_id) ?? [];
				if (owned.length === 0)
					return (
						<span className="text-muted-foreground text-xs italic">—</span>
					);
				return (
					<div className="flex flex-wrap gap-1">
						{owned.map((code) => (
							<Badge
								key={code}
								variant="destructive"
								className="px-1.5 py-0 font-mono text-xs"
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
			meta: { title: "Email" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Email" />
			),
			cell: ({ row }) => {
				const email = row.original.email;
				return email ? (
					<span className="text-sm">{email}</span>
				) : (
					<span className="text-muted-foreground text-xs italic">—</span>
				);
			},
		},
		{
			accessorKey: "gender",
			meta: { title: "Gender" },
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
			meta: { title: "Age" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Age" />
			),
			cell: ({ row }) => {
				const age = row.original.age;
				return age !== null && age !== undefined ? (
					<span className="text-sm">{age}</span>
				) : (
					<span className="text-muted-foreground text-xs italic">Not Set</span>
				);
			},
		},
		{
			accessorKey: "birth_date",
			meta: { title: "Birth Date" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Birth Date" />
			),
			cell: ({ row }) => {
				const birthDate = row.original.birth_date;
				return birthDate ? (
					<span className="text-sm">{formatDateOnlyInZone(birthDate)}</span>
				) : (
					<span className="text-muted-foreground text-xs italic">Not Set</span>
				);
			},
		},
		{
			accessorKey: "current_loyalty_points",
			id: "loyalty_points",
			meta: { title: "Loyalty Points" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Points" />
			),
			cell: ({ row }) => (
				<span className="font-semibold text-primary text-sm">
					{row.original.current_loyalty_points}
				</span>
			),
		},
		{
			accessorKey: "status",
			meta: { title: "Status" },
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

	if (customLabels && customLabels.length > 0) {
		for (const label of customLabels) {
			columns.push({
				id: `custom_label_${label.payload}`,
				accessorFn: (row) =>
					row.labels.find((l) => l.custom_label_id === label.id)?.value,
				meta: { title: label.label },
				header: ({ column }) => (
					<DataTableColumnHeader column={column} title={label.label} />
				),
				cell: ({ row }) => {
					const customerLabel = row.original.labels.find(
						(l) => l.custom_label_id === label.id,
					);
					return customerLabel?.value ? (
						<span className="text-sm">{customerLabel.value}</span>
					) : (
						<span className="text-muted-foreground text-xs italic">—</span>
					);
				},
			});
		}
	}

	return columns;
}
