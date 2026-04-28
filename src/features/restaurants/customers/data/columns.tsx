import type { ColumnDef } from "@tanstack/react-table";
import { Link, Unlink } from "lucide-react";
import {
	DataTableColumnHeader,
	DataTableTimestampCell,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card";
import { formatDateOnlyInZone } from "@/lib/datetime";
import type { Customer } from "@/server/api/customers/schema";
import type { CustomLabel } from "@/server/api/restaurants/schema";
import {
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
	customLabels?: CustomLabel[],
	hasPosIntegration?: boolean,
): ColumnDef<Customer>[] => {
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
		...(hasPosIntegration
			? [
					{
						id: "synced_ids",
						meta: { title: "Synced" },
						header: ({ column }) => (
							<DataTableColumnHeader column={column} title="Synced" />
						),
						cell: ({ row }) => {
							const syncedIds = row.original.synced_ids;
							if (!syncedIds || syncedIds.length === 0) {
								return (
									<div className="flex w-full justify-center">
										<Unlink className="h-4 w-4 cursor-not-allowed text-red-600" />
									</div>
								);
							}

							return (
								<div className="flex w-full justify-center gap-2">
									{syncedIds.map((sync) => (
										<HoverCard key={sync.external_id}>
											<HoverCardTrigger className="cursor-pointer outline-none">
												<Link className="h-4 w-4 text-green-600 transition-colors hover:text-green-700" />
											</HoverCardTrigger>
											<HoverCardContent className="w-auto p-3 text-sm">
												<p className="font-semibold capitalize">
													{sync.brand_name}
												</p>
												<p className="font-mono text-muted-foreground text-xs">
													{sync.external_id}
												</p>
											</HoverCardContent>
										</HoverCard>
									))}
								</div>
							);
						},
					} as ColumnDef<Customer>,
				]
			: []),
		{
			accessorKey: "gender",
			meta: { title: "Gender" },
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
				<DataTableColumnHeader column={column} title="Loyalty Points" />
			),
			cell: ({ row }) => (
				<div className="flex w-full justify-center">
					<button
						type="button"
						className="cursor-pointer rounded-md px-2 py-1 font-semibold text-primary text-sm hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
						onClick={(event) => {
							event.stopPropagation();
							actions.onOpenLoyaltyPoints(row.original);
						}}
					>
						{row.original.current_loyalty_points}
					</button>
				</div>
			),
		},
		{
			accessorKey: "is_completed_review",
			meta: { title: "Restaurant Review" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Restaurant Review" />
			),
			cell: ({ row }) => {
				const reviewBadge = getCustomerReviewBadgeMeta(
					row.original.is_completed_review,
				);

				return (
					<div className="flex w-full justify-center">
						<button
							type="button"
							className="cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
							onClick={(event) => {
								event.stopPropagation();
								actions.onOpenReview(row.original);
							}}
						>
							<Badge variant={reviewBadge.variant}>{reviewBadge.label}</Badge>
						</button>
					</div>
				);
			},
		},
	];

	// Dynamic Custom Labels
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

	if (permissions.canArchiveCustomers) {
		columns.push({
			accessorKey: "lifecycle_state",
			meta: { title: "Customer Status" },
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="Customer Status" />
			),
			cell: ({ row }) => {
				const isActive = row.original.lifecycle_state === "active";
				return (
					<Badge variant={isActive ? "success" : "warning"}>
						{isActive ? "Active" : "Archived"}
					</Badge>
				);
			},
		});
	}

	columns.push(
		{
			accessorKey: "created_at",
			meta: { title: "Joined" },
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
