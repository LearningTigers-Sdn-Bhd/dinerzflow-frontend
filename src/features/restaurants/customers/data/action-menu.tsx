import {
	Archive,
	Edit,
	Gem,
	MessageSquareText,
	MoreHorizontal,
	RotateCcw,
	Ticket,
	Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Customer } from "@/server/api/customers/schema";

export type CustomerActionHandlers = {
	onEdit: (customer: Customer) => void;
	onArchive: (customer: Customer) => void;
	onRestore: (customer: Customer) => void;
	onForceDelete: (customer: Customer) => void;
	onOpenVouchers: (customer: Customer) => void;
	onOpenLoyaltyPoints: (customer: Customer) => void;
	onOpenReview: (customer: Customer) => void;
};

export function CustomerActionMenu({
	customer,
	permissions,
	actions,
}: {
	customer: Customer;
	permissions: {
		canEditCustomers: boolean;
		canArchiveCustomers: boolean;
		canForceDeleteCustomers: boolean;
	};
	actions: CustomerActionHandlers;
}) {
	const isArchived = customer.lifecycle_state === "archived";

	if (
		!permissions.canEditCustomers &&
		!permissions.canArchiveCustomers &&
		!permissions.canForceDeleteCustomers
	) {
		return null;
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button variant="ghost" className="h-8 w-8 p-0">
						<MoreHorizontal className="h-4 w-4" />
						<span className="sr-only">Open menu</span>
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="w-56">
				<DropdownMenuGroup>
					<DropdownMenuLabel>Actions</DropdownMenuLabel>
					<DropdownMenuItem
						onClick={() => actions.onOpenLoyaltyPoints(customer)}
					>
						<Gem className="mr-2 h-4 w-4" />
						View Loyalty Points
					</DropdownMenuItem>
					<DropdownMenuItem onClick={() => actions.onOpenReview(customer)}>
						<MessageSquareText className="mr-2 h-4 w-4" />
						View Review
					</DropdownMenuItem>
					<DropdownMenuItem onClick={() => actions.onOpenVouchers(customer)}>
						<Ticket className="mr-2 h-4 w-4" />
						Vouchers Received
					</DropdownMenuItem>
					{permissions.canEditCustomers && (
						<DropdownMenuItem onClick={() => actions.onEdit(customer)}>
							<Edit className="mr-2 h-4 w-4" />
							Edit
						</DropdownMenuItem>
					)}
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				{isArchived ? (
					<DropdownMenuGroup>
						{permissions.canArchiveCustomers && (
							<DropdownMenuItem onClick={() => actions.onRestore(customer)}>
								<RotateCcw className="mr-2 h-4 w-4" />
								Restore
							</DropdownMenuItem>
						)}
						{permissions.canForceDeleteCustomers && (
							<DropdownMenuItem
								onClick={() => actions.onForceDelete(customer)}
								className="text-destructive"
							>
								<Trash2 className="mr-2 h-4 w-4" />
								Delete Permanently
							</DropdownMenuItem>
						)}
					</DropdownMenuGroup>
				) : (
					<DropdownMenuGroup>
						{permissions.canArchiveCustomers && (
							<DropdownMenuItem
								onClick={() => actions.onArchive(customer)}
								className="text-destructive"
							>
								<Archive className="mr-2 h-4 w-4" />
								Archive
							</DropdownMenuItem>
						)}
					</DropdownMenuGroup>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
