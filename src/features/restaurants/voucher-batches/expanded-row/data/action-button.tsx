import { Link } from "@tanstack/react-router";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import type { CustomerDetail } from "./columns";

export type CustomerActionHandlers = {
	onView?: (customer: CustomerDetail) => void;
};

export function CustomerActionButton({
	customer,
	restaurantPublicId,
}: {
	customer: CustomerDetail;
	restaurantPublicId: string;
}) {
	const { close } = useModal();

	return (
		<Button
			variant="ghost"
			size="sm"
			nativeButton={false}
			className="h-8 gap-2 px-2 lg:px-3"
			render={
				<Link
					to="/restaurants/$publicId/customers"
					params={{ publicId: restaurantPublicId }}
					search={{ q: customer.name }}
					onClick={() => {
						// Close the recipients modal when navigating to customers
						close();
					}}
				>
					<User className="h-4 w-4" />
					<span className="hidden text-xs lg:inline">Find in Customers</span>
				</Link>
			}
		/>
	);
}
