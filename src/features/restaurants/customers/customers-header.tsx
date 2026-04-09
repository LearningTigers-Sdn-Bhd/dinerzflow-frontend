import { ContactRound, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useCustomersActions } from "./customers-actions-context";

export function CustomersHeader() {
	const {
		openCreateModal,
		permissions: { canCreateCustomers },
	} = useCustomersActions();

	return (
		<Heading
			title="Customers"
			description="Manage customer profiles for this restaurant."
			icon={ContactRound}
		>
			{canCreateCustomers && (
				<Button onClick={openCreateModal} variant="headerPrimary">
					<Plus className="mr-2 h-4 w-4" />
					New Customer
				</Button>
			)}
		</Heading>
	);
}
