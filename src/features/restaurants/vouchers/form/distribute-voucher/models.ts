import type { Customer } from "@/server/api/customers/schema";
import type { Voucher } from "@/server/api/vouchers/schema";
import type { DistributionCell } from "./utils/distribution-allocation";

export type DistributeVoucherStep = 1 | 2 | 3;

export interface VoucherScenarioSummary {
	voucher: Voucher;
	sendingCount: number;
	skippedCount: number;
	reminderCount: number;
	detailParts: string[];
}

export interface DistributionViewState {
	step: DistributeVoucherStep;
	selectedVouchers: Map<string, Voucher>;
	selectedCustomers: Map<string, Customer>;
	selectedVoucherList: Voucher[];
	selectedCustomerList: Customer[];
	voucherCount: number;
	customerCount: number;
	ownershipMap: Map<string, string[]>;
	confirmationMatrix: Map<string, DistributionCell[]>;
	voucherScenarioSummary: VoucherScenarioSummary[];
	isSubmitting: boolean;
}
