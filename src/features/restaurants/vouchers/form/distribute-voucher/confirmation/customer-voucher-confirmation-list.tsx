import { useEffect, useMemo, useState } from "react";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { Customer } from "@/server/api/customers/schema";
import type { Voucher } from "@/server/api/vouchers/schema";
import type { DistributionCell } from "../utils/distribution-allocation";
import { CustomerConfirmationHeader } from "./customer-confirmation-header";
import { CustomerVoucherRow } from "./customer-voucher-row";

interface CustomerVoucherConfirmationListProps {
	customers: Customer[];
	vouchers: Voucher[];
	rowsByCustomer: Map<string, DistributionCell[]>;
	onToggle: (cell: DistributionCell, checked: boolean) => void;
}

export function CustomerVoucherConfirmationList({
	customers,
	vouchers,
	rowsByCustomer,
	onToggle,
}: CustomerVoucherConfirmationListProps) {
	const initialOpenByCustomer = useMemo(
		() =>
			Object.fromEntries(
				customers.map((customer) => [customer.public_id, true]),
			),
		[customers],
	);
	const [openByCustomer, setOpenByCustomer] = useState(initialOpenByCustomer);

	useEffect(() => {
		setOpenByCustomer((prev) => ({
			...initialOpenByCustomer,
			...prev,
		}));
	}, [initialOpenByCustomer]);

	if (customers.length === 0 || vouchers.length === 0) {
		return (
			<div className="rounded-lg border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
				Select vouchers and customers to preview confirmation details.
			</div>
		);
	}

	return (
		<div className="overflow-hidden rounded-md border bg-card">
			{customers.map((customer) => (
				<CustomerConfirmationSection
					key={customer.public_id}
					customer={customer}
					cells={rowsByCustomer.get(customer.public_id) ?? []}
					open={openByCustomer[customer.public_id] ?? true}
					onOpenChange={(nextOpen) =>
						setOpenByCustomer((prev) => ({
							...prev,
							[customer.public_id]: nextOpen,
						}))
					}
					onToggle={onToggle}
				/>
			))}
		</div>
	);
}

function CustomerConfirmationSection({
	customer,
	cells,
	open,
	onOpenChange,
	onToggle,
}: {
	customer: Customer;
	cells: DistributionCell[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onToggle: (cell: DistributionCell, checked: boolean) => void;
}) {
	const linkedCount = cells.filter((cell) => cell.status === "linked").length;
	const sendingCount = cells.filter((cell) => cell.status === "sending").length;
	const skippedCount = cells.length - linkedCount - sendingCount;

	return (
		<Collapsible
			open={open}
			onOpenChange={onOpenChange}
			className="group/collapsible border-b last:border-b-0"
		>
			<CollapsibleTrigger
				nativeButton={false}
				render={(props) => (
					<div {...props}>
						<CustomerConfirmationHeader
							customer={customer}
							linkedCount={linkedCount}
							sendingCount={sendingCount}
							skippedCount={skippedCount}
						/>
					</div>
				)}
			/>

			<CollapsibleContent>
				<div className="border-t bg-muted/10">
					<div className="divide-y">
						{cells.map((cell) => (
							<CustomerVoucherRow
								key={cell.key}
								cell={cell}
								onToggle={onToggle}
							/>
						))}
					</div>
				</div>
			</CollapsibleContent>
		</Collapsible>
	);
}
