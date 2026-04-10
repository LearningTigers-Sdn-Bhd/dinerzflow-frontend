import { createStore } from "zustand/vanilla";
import type { Customer } from "@/server/api/customers/schema";
import type { Voucher } from "@/server/api/vouchers/schema";
import type { DistributeVoucherStep } from "../models";
import type { ManualSelectionMap } from "../utils/distribution-allocation";

export interface DistributeVoucherStoreState {
	step: DistributeVoucherStep;
	isSubmitting: boolean;
	selectedVouchers: Map<string, Voucher>;
	selectedCustomers: Map<string, Customer>;
	manualSelections: ManualSelectionMap;
	ownershipMap: Map<string, string[]>;
}

export interface DistributeVoucherStoreActions {
	setStep: (step: DistributeVoucherStep) => void;
	setSubmitting: (value: boolean) => void;
	setSelectedVouchers: (value: Map<string, Voucher>) => void;
	setSelectedCustomers: (value: Map<string, Customer>) => void;
	setManualSelections: (value: ManualSelectionMap) => void;
	setOwnershipMap: (value: Map<string, string[]>) => void;
	clearVouchers: () => void;
	clearCustomers: () => void;
}

export type DistributeVoucherStore = DistributeVoucherStoreState &
	DistributeVoucherStoreActions;

export function createDistributeVoucherStore(initialVouchers?: Voucher[]) {
	return createStore<DistributeVoucherStore>((set) => ({
		step: initialVouchers && initialVouchers.length > 0 ? 2 : 1,
		isSubmitting: false,
		selectedVouchers: new Map(
			initialVouchers?.map((voucher) => [voucher.public_id, voucher]) ?? [],
		),
		selectedCustomers: new Map(),
		manualSelections: new Map(),
		ownershipMap: new Map(),
		setStep: (step) => set({ step }),
		setSubmitting: (isSubmitting) => set({ isSubmitting }),
		setSelectedVouchers: (selectedVouchers) => set({ selectedVouchers }),
		setSelectedCustomers: (selectedCustomers) => set({ selectedCustomers }),
		setManualSelections: (manualSelections) => set({ manualSelections }),
		setOwnershipMap: (ownershipMap) => set({ ownershipMap }),
		clearVouchers: () =>
			set({
				selectedVouchers: new Map(),
				manualSelections: new Map(),
				ownershipMap: new Map(),
			}),
		clearCustomers: () =>
			set({
				selectedCustomers: new Map(),
				manualSelections: new Map(),
			}),
	}));
}
