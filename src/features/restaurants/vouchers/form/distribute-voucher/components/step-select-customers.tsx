import { Users } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import type { Customer } from "@/server/api/customers/schema";
import { CustomersPickerTable } from "../customer-table";

export function StepSelectCustomers({
	restaurantId,
	selectedCustomers,
	ownershipMap,
	selectedVouchersCount,
	customerCount,
	onSelectionChange,
}: {
	restaurantId: string;
	selectedCustomers: Map<string, Customer>;
	ownershipMap: Map<string, string[]>;
	selectedVouchersCount: number;
	customerCount: number;
	onSelectionChange: (updated: Map<string, Customer>) => void;
}) {
	return (
		<div className="p-1">
			<div className="mb-4">
				<Heading icon={Users} title="Select Customers">
					{customerCount > 0 ? (
						<span className="font-medium text-muted-foreground text-xs">
							{customerCount} selected
						</span>
					) : null}
				</Heading>
			</div>

			<CustomersPickerTable
				restaurantId={restaurantId}
				selectedIds={selectedCustomers}
				onSelectionChange={onSelectionChange}
				ownershipMap={ownershipMap}
				selectedVouchersCount={selectedVouchersCount}
			/>
		</div>
	);
}
