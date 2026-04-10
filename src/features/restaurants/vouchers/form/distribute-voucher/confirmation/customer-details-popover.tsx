import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { getCustomerGenderBadgeMeta } from "@/features/restaurants/customers/lib/customer-badges";
import type { Customer } from "@/server/api/customers/schema";

export function CustomerDetailsPopover({ customer }: { customer: Customer }) {
	const genderBadge = getCustomerGenderBadgeMeta(customer.gender);

	return (
		<Popover>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="size-6 text-muted-foreground"
						onClick={(event) => event.stopPropagation()}
						onPointerDown={(event) => event.stopPropagation()}
					/>
				}
			>
				<Eye className="h-3.5 w-3.5" />
				<span className="sr-only">View customer details</span>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				className="w-[240px]"
				onClick={(event) => event.stopPropagation()}
			>
				<div className="space-y-2.5 text-sm">
					<p className="font-semibold text-foreground">Customer Details</p>
					<div className="flex items-center justify-between gap-3">
						<span className="text-muted-foreground">Gender</span>
						<Badge variant={genderBadge.variant} className="rounded-md">
							{genderBadge.label}
						</Badge>
					</div>
					<div className="flex items-center justify-between gap-3">
						<span className="text-muted-foreground">Age</span>
						<span className="font-medium text-foreground">
							{customer.age ?? "Not Set"}
						</span>
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
}
