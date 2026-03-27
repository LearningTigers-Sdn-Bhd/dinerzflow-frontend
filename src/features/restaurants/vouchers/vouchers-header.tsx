import { Link } from "@tanstack/react-router";
import { Code2, Plus, Send, Share2, Ticket } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { cn } from "@/lib/utils";
import { useVouchersActions } from "./vouchers-actions-context";

export function VouchersHeader({ publicId }: { publicId: string }) {
	const {
		openCreateModal,
		openDistributeAllToAllConfirm,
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
			<div className="flex flex-col gap-2 md:flex-row md:items-center">
				{canViewVoucherEndpoints && (
					<Link
						to="/restaurants/$publicId/vouchers/endpoints"
						params={{ publicId }}
						className={cn(
							buttonVariants({ variant: "outline" }),
							"w-full md:w-auto",
						)}
					>
						<Code2 className="mr-2 h-4 w-4" />
						API Endpoints
					</Link>
				)}
				{canEditVouchers && (
					<Button
						variant="outline"
						onClick={openDistributeAllToAllConfirm}
						className="w-full md:w-auto"
					>
						<Send className="mr-2 h-4 w-4" />
						Send All Vouchers
					</Button>
				)}
				{canEditVouchers && (
					<Button
						variant="outline"
						onClick={openDistributeModal}
						className="w-full md:w-auto"
					>
						<Share2 className="mr-2 h-4 w-4" />
						Distribute Vouchers
					</Button>
				)}
				{canCreateVouchers && (
					<Button onClick={openCreateModal} className="w-full md:w-auto">
						<Plus className="mr-2 h-4 w-4" />
						New Voucher
					</Button>
				)}
			</div>
		</Heading>
	);
}
