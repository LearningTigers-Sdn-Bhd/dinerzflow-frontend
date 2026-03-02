import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Customer } from "@/server/api/customers/schema";
import {
	type CustomerActionHandlers,
	CustomerActionMenu,
} from "./data/action-menu";

type CustomerCardProps = React.ComponentPropsWithoutRef<typeof Card> & {
	customer: Customer;
	permissions: {
		canEditCustomers: boolean;
		canArchiveCustomers: boolean;
		canForceDeleteCustomers: boolean;
	};
	actions: CustomerActionHandlers;
};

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

export function CustomerCard({
	customer,
	permissions,
	actions,
	className,
	...props
}: CustomerCardProps) {
	const isArchived = customer.deleted_at !== null;

	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
				<div className="space-y-1 min-w-0 flex-1">
					<CardTitle className="text-base font-bold truncate">
						{customer.name}
					</CardTitle>
					<div className="flex flex-col gap-0.5 mt-1">
						{customer.email && (
							<p className="text-xs text-muted-foreground truncate">
								{customer.email}
							</p>
						)}
						{customer.phone && (
							<p className="text-xs text-muted-foreground truncate">
								{customer.phone}
							</p>
						)}
					</div>
				</div>
				<CustomerActionMenu
					customer={customer}
					permissions={permissions}
					actions={actions}
				/>
			</CardHeader>
			<CardContent className="p-4 pt-0">
				<div className="flex flex-wrap items-center gap-2">
					{customer.gender && (
						<Badge variant={genderVariants[customer.gender] ?? "outline"}>
							{genderLabels[customer.gender]}
						</Badge>
					)}
					{customer.age !== null && customer.age !== undefined && (
						<Badge variant="outline">Age {customer.age}</Badge>
					)}
					{isArchived && <Badge variant="outline">Archived</Badge>}
				</div>
			</CardContent>
		</Card>
	);
}
