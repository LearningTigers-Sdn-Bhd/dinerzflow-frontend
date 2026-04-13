import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCustomerGenderBadgeMeta } from "@/features/restaurants/customers/lib/customer-badges";
import { cn } from "@/lib/utils";
import { CustomerActionButton } from "./data/action-button";
import type { CustomerDetail } from "./data/columns";

type CustomerCardProps = React.ComponentPropsWithoutRef<typeof Card> & {
	customer: CustomerDetail;
	restaurantPublicId: string;
};

export function CustomerCard({
	customer,
	restaurantPublicId,
	className,
	...props
}: CustomerCardProps) {
	const genderBadge = getCustomerGenderBadgeMeta(customer.gender);

	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
				<div className="min-w-0 flex-1 space-y-1">
					<CardTitle className="truncate font-bold text-sm">
						{customer.name}
					</CardTitle>
					<div className="mt-1 flex flex-col gap-0.5">
						{customer.email && (
							<p className="truncate text-muted-foreground text-[10px]">
								{customer.email}
							</p>
						)}
						{customer.phone && (
							<p className="truncate text-muted-foreground text-[10px]">
								{customer.phone}
							</p>
						)}
					</div>
				</div>
				<CustomerActionButton
					customer={customer}
					restaurantPublicId={restaurantPublicId}
				/>
			</CardHeader>
			<CardContent className="p-4 pt-0">
				<div className="flex flex-wrap items-center gap-1.5">
					<Badge variant={genderBadge.variant} className="text-[10px]">
						{genderBadge.label}
					</Badge>
					{customer.age !== null && customer.age !== undefined && (
						<Badge variant="outline" className="text-[10px]">
							Age {customer.age}
						</Badge>
					)}
					{customer.custom_labels.map((l) => (
						<Badge key={l.id} variant="outline" className="text-[10px]">
							{l.name}: {l.value}
						</Badge>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
