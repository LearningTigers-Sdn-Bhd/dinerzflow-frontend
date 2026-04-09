import { useNavigate } from "@tanstack/react-router";
import { Code2, Plus, Send, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { useVouchersActions } from "./vouchers-actions-context";

export function VouchersHeader({ publicId }: { publicId: string }) {
	const navigate = useNavigate();
	const {
		openCreateModal,
		openDistributeModal,
		permissions: {
			canCreateVouchers,
			canEditVouchers,
			canViewVoucherEndpoints,
		},
	} = useVouchersActions();

	return (
		<Heading
			title="Vouchers"
			description="Manage promotional codes and discounts for this restaurant."
			icon={Ticket}
		>
			{canViewVoucherEndpoints && (
				<Button
					variant="headerOutline"
					onClick={() =>
						navigate({
							to: "/restaurants/$publicId/vouchers/endpoints",
							params: { publicId },
						})
					}
				>
					<Code2 className="mr-2 h-4 w-4" />
					API Endpoints
				</Button>
			)}
			{canEditVouchers && (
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
