import { ChevronDown, Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Customer } from "@/server/api/customers/schema";
import { CustomerDetailsPopover } from "./customer-details-popover";
import { getCustomerSummaryBadges } from "./distribution-status-meta";

export function CustomerConfirmationHeader({
	customer,
	linkedCount,
	sendingCount,
	skippedCount,
}: {
	customer: Customer;
	linkedCount: number;
	sendingCount: number;
	skippedCount: number;
}) {
	const summaryBadges = getCustomerSummaryBadges({
		linkedCount,
		sendingCount,
		skippedCount,
	});

	return (
		<div className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/30">
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-1.5">
					<p className="truncate font-semibold text-sm">{customer.name}</p>
					<CustomerDetailsPopover customer={customer} />
				</div>
				<div className="mt-1 flex items-center gap-3 text-muted-foreground text-xs">
					{customer.email ? (
						<span className="inline-flex items-center gap-1 truncate">
							<Mail className="h-3 w-3" />
							{customer.email}
						</span>
					) : null}
					{customer.phone ? (
						<span className="inline-flex items-center gap-1 truncate">
							<Phone className="h-3 w-3" />
							{customer.phone}
						</span>
					) : null}
				</div>
				<div className="mt-2 flex flex-wrap items-center gap-1.5">
					{summaryBadges.map((item) => (
						<Badge
							key={item.label}
							variant={item.variant}
							className="rounded-md text-[11px]"
						>
							{item.label}
						</Badge>
					))}
				</div>
			</div>
			<ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-data-open/collapsible:rotate-180" />
		</div>
	);
}
