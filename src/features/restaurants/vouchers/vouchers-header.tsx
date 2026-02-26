import { Plus, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useVouchersMutations } from "./hooks/use-vouchers-mutations";

export function VouchersHeader({
	restaurantId,
	canCreate,
}: {
	restaurantId: string;
	canCreate: boolean;
}) {
	const { openCreateModal } = useVouchersMutations(restaurantId);

	return (
		<Heading
			title="Vouchers"
			description="Manage promotional codes and discounts for this restaurant."
			icon={Ticket}
		>
			<div className="flex w-full items-center gap-2 md:w-auto">
				{canCreate && (
					<Button onClick={openCreateModal} className="w-full md:w-auto">
						<Plus className="mr-2 h-4 w-4" />
						New Voucher
					</Button>
				)}
			</div>
		</Heading>
	);
}
