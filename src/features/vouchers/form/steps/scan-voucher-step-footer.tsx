import { DialogFooter } from "@/components/ui/dialog";
import type { VoucherInfo } from "@/server/api/vouchers";
import type { Step } from "../scan-voucher-context";
import { StepActionsFooter } from "./step-actions-footer";

interface ScanVoucherStepFooterProps {
	variant: "inline" | "modal";
	step: Step;
	voucherInfo: VoucherInfo | null;
	scanError: "limit_reached" | "generic" | null;
	isVerifying: boolean;
	originalPrice: number;
	isSubmitting: boolean;
	onCancel: () => void;
	onBackToOptions: () => void;
	onRetry: () => void;
	onReset: () => void;
	onNext: () => void;
	onBack: () => void;
	onConfirm: () => void;
}

export function ScanVoucherStepFooter({
	variant,
	step,
	voucherInfo,
	scanError,
	isVerifying,
	originalPrice,
	isSubmitting,
	onCancel,
	onBackToOptions,
	onRetry,
	onReset,
	onNext,
	onBack,
	onConfirm,
}: ScanVoucherStepFooterProps) {
	const retryLabel =
		scanError === "limit_reached"
			? "Scan Another"
			: scanError === "generic"
				? "Try Again"
				: null;

	const canProceed =
		voucherInfo?.voucher.voucher_type === "free_items" || originalPrice > 0;

	const actions = (
		<StepActionsFooter
			step={step}
			variant={variant}
			onCancel={onCancel}
			onBackToOptions={onBackToOptions}
			onRetry={onRetry}
			onReset={onReset}
			onNext={onNext}
			onBack={onBack}
			onConfirm={onConfirm}
			retryLabel={retryLabel}
			canProceed={canProceed}
			isVerifying={isVerifying}
			isSubmitting={isSubmitting}
		/>
	);

	if (variant === "modal") {
		return <DialogFooter>{actions}</DialogFooter>;
	}

	if (step === "selection") {
		return null;
	}

	return <div className="border-t px-2 pt-4">{actions}</div>;
}
