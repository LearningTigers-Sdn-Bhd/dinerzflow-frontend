import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import type { VoucherInfo } from "@/server/api/vouchers";

export type ScanVoucherFormValues = {
	publicId: string;
	originalPrice: number;
	finalPrice: number;
	discountedPrice: number;
};

export type Step =
	| "selection"
	| "scan"
	| "manual"
	| "details"
	| "confirm"
	| "pos_pending"
	| "pos_success";

export interface ScannerState {
	step: Step;
	setStep: (step: Step) => void;
	isVerifying: boolean;
	setIsVerifying: (value: boolean) => void;
	voucherInfo: VoucherInfo | null;
	setVoucherInfo: (info: VoucherInfo | null) => void;
	redemptionData: {
		originalPrice: number;
		finalPrice: number;
		discountedPrice: number;
	} | null;
	setRedemptionData: (
		data: {
			originalPrice: number;
			finalPrice: number;
			discountedPrice: number;
		} | null,
	) => void;
	scanError: "limit_reached" | "generic" | null;
	setScanError: (error: "limit_reached" | "generic" | null) => void;
	variant: "inline" | "modal";
	onClose: () => void;
}

const { fieldContext, formContext } = createFormHookContexts();

export const { useAppForm, withForm } = createFormHook({
	fieldComponents: {},
	formComponents: {},
	fieldContext,
	formContext,
});
