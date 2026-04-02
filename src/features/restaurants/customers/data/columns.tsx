import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { formatUtcToMyt } from "@/lib/datetime";
import type { Customer } from "@/server/api/customers/schema";
import { type CustomerActionHandlers, CustomerActionMenu } from "./action-menu";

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
				<DataTableColumnHeader column={column} title="Name" />
			),
			cell: ({ row }) => {
				return <span className="font-medium">{row.original.name}</span>;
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
	];

	if (permissions.canArchiveCustomers) {
		columns.push({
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
		});
	}

	columns.push(
		{
			accessorKey: "created_at",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Joined" />
			),
			cell: ({ row }) => {
				const date = row.getValue("created_at") as string;
				return (
					<span className="text-sm text-muted-foreground">
						{formatUtcToMyt(date, "MMM dd, yyyy")}
					</span>
				);
			},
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
