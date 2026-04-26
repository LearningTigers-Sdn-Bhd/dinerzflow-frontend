import { Plus, Send, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useVouchersActions } from "./vouchers-actions-context";

export function VouchersHeader({ publicId: _publicId }: { publicId: string }) {
	const {
		openCreateModal,
		openDistributeModal,
		permissions: { canCreateVouchers, canDistributeVouchers },
	} = useVouchersActions();

	return (
		<Heading
			title="Vouchers"
			description="Manage promotional codes and discounts for this restaurant."
			icon={Ticket}
		>
			{canDistributeVouchers && (
				<Button variant="headerOutline" onClick={() => openDistributeModal()}>
					<Send className="mr-2 h-4 w-4" />
					Send Vouchers
				</Button>
			)}
			{canCreateVouchers && (
				<Button onClick={openCreateModal} variant="headerPrimary">
					<Plus className="mr-2 h-4 w-4" />
					New Voucher
				</Button>
			)}
		</Heading>
	);
}
