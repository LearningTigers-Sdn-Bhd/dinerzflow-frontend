import { Ticket } from "lucide-react";
import { Heading } from "@/components/ui/heading";
import type { Voucher } from "@/server/api/vouchers/schema";
import { VoucherPickerTable } from "../voucher-table";

export function StepSelectVouchers({
	restaurantId,
	selectedVouchers,
	voucherCount,
	onSelectionChange,
}: {
	restaurantId: string;
	selectedVouchers: Map<string, Voucher>;
	voucherCount: number;
	onSelectionChange: (updated: Map<string, Voucher>) => void;
}) {
	return (
		<div className="p-1">
			<div className="mb-4">
				<Heading icon={Ticket} title="Select Vouchers">
					{voucherCount > 0 ? (
						<span className="font-medium text-muted-foreground text-xs">
							{voucherCount} selected
						</span>
					) : null}
				</Heading>
			</div>

			<VoucherPickerTable
				restaurantId={restaurantId}
				selectedIds={selectedVouchers}
				onSelectionChange={onSelectionChange}
			/>
		</div>
	);
}
