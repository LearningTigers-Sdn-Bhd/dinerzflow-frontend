import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { getCustomerGenderBadgeMeta } from "@/features/restaurants/customers/lib/customer-badges";
import type { CustomLabel } from "@/server/api/restaurants/schema";
import type { VoucherBatchDetail } from "@/server/api/voucher-batches/schema";
import { CustomerActionButton } from "./action-button";

export type CustomerDetail = VoucherBatchDetail["customers"][number];

export const getCustomerColumns = (
	restaurantPublicId: string,
	customLabels: CustomLabel[] = [],
): ColumnDef<CustomerDetail>[] => {
	const columns: ColumnDef<CustomerDetail>[] = [
		{
			accessorKey: "name",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Customer" />
			),
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="font-medium text-sm">{row.original.name}</span>
					<span className="font-mono text-muted-foreground text-xs">
						{row.original.phone}
					</span>
				</div>
			),
		},
		{
			accessorKey: "email",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Email" />
			),
			cell: ({ row }) => (
				<span className="text-sm">{row.original.email ?? "—"}</span>
			),
		},
		{
			accessorKey: "age",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Age" />
			),
			cell: ({ row }) => (
				<span className="text-sm">{row.original.age ?? "—"}</span>
			),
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
	];

	// Dynamic Custom Labels to match the actual customers table
	if (customLabels && customLabels.length > 0) {
		for (const label of customLabels) {
			columns.push({
				// Use payload for the ID to match backend sort_by and main CustomersTable
				id: `custom_label_${label.payload}`,
				accessorFn: (row) =>
					row.custom_labels.find((l) => l.id === label.id)?.value,
				header: ({ column }) => (
					<DataTableColumnHeader column={column} title={label.label} />
				),
				cell: ({ row }) => {
					// In VoucherBatchDetail, custom_labels is a list of { id, name, value }
					const customerLabel = row.original.custom_labels.find(
						(l) => l.id === label.id,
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

	// Add actions and make it sticky right
	columns.push({
		id: "actions",
		cell: ({ row }) => (
			<CustomerActionButton
				customer={row.original}
				restaurantPublicId={restaurantPublicId}
			/>
		),
		meta: { sticky: "right" },
	});

	return columns;
};
