import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Customer } from "@/server/api/customers/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import {
	type CustomerActionHandlers,
	CustomerActionMenu,
} from "./data/action-menu";
import {
	getCustomerArchivedBadgeMeta,
	getCustomerGenderBadgeMeta,
	getCustomerReviewBadgeMeta,
} from "./lib/customer-badges";

type CustomerCardProps = React.ComponentPropsWithoutRef<typeof Card> & {
	customer: Customer;
	restaurant: Restaurant;
	permissions: {
		canEditCustomers: boolean;
		canArchiveCustomers: boolean;
		canForceDeleteCustomers: boolean;
	};
	actions: CustomerActionHandlers;
};

export function CustomerCard({
	customer,
	restaurant,
	permissions,
	actions,
	className,
	...props
}: CustomerCardProps) {
	const isArchived = customer.deleted_at !== null;
	const reviewBadge = getCustomerReviewBadgeMeta(customer.is_completed_review);
	const genderBadge = getCustomerGenderBadgeMeta(customer.gender);
	const statusBadge = getCustomerArchivedBadgeMeta(isArchived);

	const customLabels = restaurant.custom_labels ?? [];

	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
				<div className="min-w-0 flex-1 space-y-1">
					<CardTitle className="truncate font-bold text-base">
						{customer.name}
					</CardTitle>
					<div className="mt-1 flex flex-col gap-0.5">
						{customer.email && (
							<p className="truncate text-muted-foreground text-xs">
								{customer.email}
							</p>
						)}
						{customer.phone && (
							<p className="truncate text-muted-foreground text-xs">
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
					<button
						type="button"
						onClick={(event) => {
							event.stopPropagation();
							actions.onOpenLoyaltyPoints(customer);
						}}
						className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						<Badge variant="outline">
							{customer.current_loyalty_points} Loyalty Points
						</Badge>
					</button>
					<button
						type="button"
						onClick={(event) => {
							event.stopPropagation();
							actions.onOpenReview(customer);
						}}
						className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						<Badge variant={reviewBadge.variant}>{reviewBadge.label}</Badge>
					</button>
					<Badge variant={genderBadge.variant}>{genderBadge.label}</Badge>
					{customer.age !== null && customer.age !== undefined && (
						<Badge variant="outline">Age {customer.age}</Badge>
					)}
					{customer.birth_date && (
						<Badge variant="outline">Birth Date {customer.birth_date}</Badge>
					)}
					{isArchived && (
						<Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
					)}

					{customLabels.map((label) => {
						const customerLabel = customer.labels.find(
							(l) => l.custom_label_id === label.id,
						);
						if (!customerLabel?.value) return null;
						return (
							<Badge key={label.id} variant="outline" className="font-normal">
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
}
