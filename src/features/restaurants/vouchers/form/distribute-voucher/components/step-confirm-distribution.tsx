import { Users } from "lucide-react";
import type { Customer } from "@/server/api/customers/schema";
import type { Voucher } from "@/server/api/vouchers/schema";
import { CustomerVoucherConfirmationList } from "../confirmation/customer-voucher-confirmation-list";
import type { VoucherScenarioSummary } from "../models";
import type { DistributionCell } from "../utils/distribution-allocation";
import { ReadyToDistributeSummary } from "./ready-to-distribute-summary";

export function StepConfirmDistribution({
	voucherCount,
	customerCount,
	voucherScenarioSummary,
	formatSummaryParts,
	selectedCustomerList,
	selectedVoucherList,
	confirmationMatrix,
	onToggleCell,
}: {
	voucherCount: number;
	customerCount: number;
	voucherScenarioSummary: VoucherScenarioSummary[];
	formatSummaryParts: (parts: string[]) => string;
	selectedCustomerList: Customer[];
	selectedVoucherList: Voucher[];
	confirmationMatrix: Map<string, DistributionCell[]>;
	onToggleCell: (cell: DistributionCell, checked: boolean) => void;
}) {
	return (
		<div className="flex flex-col gap-4 p-1">
			<ReadyToDistributeSummary
				summary={voucherScenarioSummary}
				formatSummaryParts={formatSummaryParts}
			/>

			<div className="flex items-center justify-between gap-3 px-1">
				<div className="flex items-center gap-2">
					<Users className="h-4 w-4 text-muted-foreground" />
					<span className="font-semibold text-sm">Per-customer checklist</span>
				</div>
				<span className="text-muted-foreground text-xs">
					{voucherCount} voucher{voucherCount !== 1 ? "s" : ""}, {customerCount}{" "}
					customer
					{customerCount !== 1 ? "s" : ""}
				</span>
			</div>

			<CustomerVoucherConfirmationList
				customers={selectedCustomerList}
				vouchers={selectedVoucherList}
				rowsByCustomer={confirmationMatrix}
				onToggle={onToggleCell}
			/>
		</div>
	);
}
