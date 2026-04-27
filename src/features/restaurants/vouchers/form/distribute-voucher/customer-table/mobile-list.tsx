import { Check, Mail, Phone, User } from "lucide-react";
import {
	DataTableEmpty,
	useDataTableContext,
	useDataTableMobileSelection,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Customer } from "@/server/api/customers/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";

export function CustomersPickerMobileList({
	ownershipMap,
	restaurant,
}: {
	ownershipMap: Map<string, string[]>;
	restaurant: Restaurant;
}) {
	const { table } = useDataTableContext<Customer>();
	const rows = table.getRowModel().rows;
	const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
	const { getCardSelectionHandlers } = useDataTableMobileSelection<Customer>();

	const customLabels = restaurant.custom_labels ?? [];

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => {
				const customer = row.original;
				const canSelect = row.getCanSelect();
				const owned = ownershipMap.get(customer.id) ?? [];

				return (
					<Card
						key={row.id}
						className={cn(
							"overflow-hidden border bg-card transition-colors",
							canSelect && "cursor-pointer",
							row.getIsSelected() && "border-primary ring-1 ring-primary/40",
							!canSelect && "opacity-70",
						)}
						{...(canSelect
							? getCardSelectionHandlers(row, hasSelectedRows)
							: {})}
					>
						<CardContent className="p-4">
							<div className="flex items-start justify-between gap-3">
								<div className="min-w-0">
									<p className="truncate font-semibold text-sm">
										{customer.name}
									</p>
									<div className="mt-1 space-y-1 text-muted-foreground text-xs">
										{customer.email ? (
											<p className="inline-flex items-center gap-1 truncate">
												<Mail className="h-3 w-3" />
												{customer.email}
											</p>
										) : null}
										{customer.phone ? (
											<p className="inline-flex items-center gap-1 truncate">
												<Phone className="h-3 w-3" />
												{customer.phone}
											</p>
										) : null}
									</div>
								</div>
								{row.getIsSelected() ? (
									<Check className="h-4 w-4 text-primary" />
								) : (
									<User className="h-4 w-4 text-muted-foreground" />
								)}
							</div>

							<div className="mt-3 flex flex-wrap items-center gap-2">
								{customer.lifecycle_state === "archived" ? (
									<Badge variant="secondary">Archived</Badge>
								) : (
									<Badge variant="default">Active</Badge>
								)}
								{owned.length > 0 ? (
									<Badge variant="destructive">{owned.length} linked</Badge>
								) : (
									<Badge variant="outline">No linked vouchers</Badge>
								)}

								{customLabels.map((label) => {
									const customerLabel = customer.labels.find(
										(l) => l.custom_label_id === label.id,
									);
									if (!customerLabel?.value) return null;
									return (
										<Badge
											key={label.id}
											variant="outline"
											className="font-normal"
										>
											<span className="mr-1 font-semibold opacity-70">
												{label.label}:
											</span>
											{customerLabel.value}
										</Badge>
									);
								})}
							</div>
						</CardContent>
					</Card>
				);
			})}
		</div>
	);
}
