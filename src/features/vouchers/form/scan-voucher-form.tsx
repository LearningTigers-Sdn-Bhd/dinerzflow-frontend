import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Card } from "@/components/ui/card";
import { analyticsKeys } from "@/server/api/analytics";
import {
	redeemVoucherFn,
	type VoucherInfo,
	verifyVoucherFn,
} from "@/server/api/vouchers";
import { type Step, useAppForm } from "./scan-voucher-context";
import { ConfirmStep } from "./steps/confirm-step";
import { DetailsStep } from "./steps/details-step";
import { ManualStep } from "./steps/manual-step";
import { ProgressStepper } from "./steps/progress-stepper";
import { ScanStep } from "./steps/scan-step";
import { ScanVoucherStepFooter } from "./steps/scan-voucher-step-footer";
import { SelectionStep } from "./steps/selection-step";

export interface ScanVoucherFormPayload {
	restaurantId: string;
}

export interface ScanVoucherFormProps
	extends ModalContentProps<ScanVoucherFormPayload> {
	variant?: "inline" | "modal";
}

export function ScanVoucherForm({
	variant = "modal",
	payload,
	close,
}: ScanVoucherFormProps) {
	const queryClient = useQueryClient();
	const [step, setStep] = useState<Step>("selection");
	const [isVerifying, setIsVerifying] = useState(false);
	const [voucherInfo, setVoucherInfo] = useState<VoucherInfo | null>(null);
	const [showInlineSuccess, setShowInlineSuccess] = useState(false);
	const [scanRetryToken, setScanRetryToken] = useState(0);
	const inlineSuccessTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
		null,
	);
	const [scanError, setScanError] = useState<
		"limit_reached" | "generic" | null
	>(null);

	const form = useAppForm({
		defaultValues: {
			publicId: "",
			originalPrice: 0,
			finalPrice: 0,
			discountedPrice: 0,
		},
		onSubmit: async ({ value }) => {
			try {
				const result = await redeemVoucherFn({
					data: {
						publicId: value.publicId,
						originalPrice: value.originalPrice,
						finalPrice: value.finalPrice,
						discountedPrice: value.discountedPrice,
					},
				});

				if (result.success) {
					toast.success("Voucher redeemed successfully!");
					await queryClient.invalidateQueries({
						queryKey: ["customers", "vouchers", payload.restaurantId],
					});
					await queryClient.invalidateQueries({
						queryKey: analyticsKeys.all,
					});
					if (variant === "inline") {
						setShowInlineSuccess(true);
						if (inlineSuccessTimeoutRef.current) {
							clearTimeout(inlineSuccessTimeoutRef.current);
						}
						inlineSuccessTimeoutRef.current = setTimeout(() => {
							setShowInlineSuccess(false);
							handleReset();
							close();
						}, 1200);
					} else {
						close();
					}
				} else {
					toast.error(result.message || "Redemption failed");
				}
			} catch (error) {
				console.error("Redeem error:", error);
				toast.error("Failed to redeem voucher");
			}
		},
	});

	useEffect(() => {
		return () => {
			if (inlineSuccessTimeoutRef.current) {
				clearTimeout(inlineSuccessTimeoutRef.current);
			}
		};
	}, []);

	const handleVerification = useCallback(
		async (identifier: string) => {
			if (isVerifying) return;
			setIsVerifying(true);

			try {
				const result = await verifyVoucherFn({
					data: { query: identifier },
				});

				if (result.success && result.data) {
					setVoucherInfo(result.data as unknown as VoucherInfo);
					form.setFieldValue("publicId", result.data.public_id);
					setScanError(null);
					setStep("details");
				} else {
					const msg = result.message ?? "";
					if (msg.toLowerCase().includes("maximum redemptions reached")) {
						setScanError("limit_reached");
						// If we're in manual entry, we should probably stay in manual but show the error?
						// But existing logic forced 'scan' step. Let's stick to showing error in current context.
						if (step === "manual") {
							toast.error("Voucher limit reached.");
						}
					} else {
						setScanError("generic");
						toast.error(
							msg.toLowerCase().includes("expired") ||
								msg.toLowerCase().includes("inactive")
								? "This voucher is expired or inactive."
								: msg.toLowerCase().includes("not found")
									? "Voucher not found. Please try again."
									: "Invalid voucher. Please try again.",
						);
					}
				}
			} catch (error) {
				console.error("Verification error:", error);
				setScanError("generic");
				toast.error("Failed to verify voucher. Please try again.");
			} finally {
				setIsVerifying(false);
			}
		},
		[isVerifying, form.setFieldValue, step],
	);

	const calculateAmounts = (ota: number) => {
		if (!voucherInfo) return;

		let discount = 0;
		const val = Number(voucherInfo.voucher.value || 0);

		if (voucherInfo.voucher.voucher_type === "percentage") {
			discount = ota * (val / 100);
		} else if (voucherInfo.voucher.voucher_type === "fixed") {
			discount = Math.min(ota, val);
		} else if (voucherInfo.voucher.voucher_type === "free_items") {
			discount = 0;
		}

		const final = Math.max(0, ota - discount);

		form.setFieldValue("originalPrice", ota);
		form.setFieldValue("discountedPrice", Number(discount.toFixed(2)));
		form.setFieldValue("finalPrice", Number(final.toFixed(2)));
	};

	const handleReset = () => {
		setStep("selection");
		setVoucherInfo(null);
		setScanError(null);
		form.reset();
	};

	const handleScanRetry = () => {
		setScanError(null);
		setIsVerifying(false);
		setScanRetryToken((token) => token + 1);
	};

	return (
		<>
			<div className="space-y-4 py-2">
				{!showInlineSuccess && step !== "selection" ? (
					<ProgressStepper step={step} />
				) : null}

				<div className="transition-all duration-300 ease-in-out">
					{showInlineSuccess && variant === "inline" ? (
						<Card className="flex flex-col items-center justify-center gap-2 border-dashed py-10 text-center">
							<CheckCircle2 className="h-10 w-10 text-emerald-600" />
							<p className="text-lg font-semibold">Voucher redeemed</p>
							<p className="text-sm text-muted-foreground">
								Resetting scanner for the next customer...
							</p>
						</Card>
					) : null}

					{!showInlineSuccess && step === "selection" && (
						<SelectionStep setStep={setStep} variant={variant} />
					)}

					{!showInlineSuccess && step === "scan" && (
						<ScanStep
							isVerifying={isVerifying}
							scanError={scanError}
							onVerify={handleVerification}
							variant={variant}
							retryToken={scanRetryToken}
						/>
					)}

					{!showInlineSuccess && step === "manual" && (
						<ManualStep
							isVerifying={isVerifying}
							onVerify={handleVerification}
						/>
					)}
					{!showInlineSuccess && step === "details" && (
						<DetailsStep
							form={form}
							voucherInfo={voucherInfo}
							onCalculate={calculateAmounts}
							variant={variant}
						/>
					)}

					{!showInlineSuccess && step === "confirm" && (
						<ConfirmStep
							form={form}
							voucherInfo={voucherInfo}
							variant={variant}
						/>
					)}
				</div>
			</div>

			{!showInlineSuccess && (
				<form.Subscribe
					selector={(state) => ({
						originalPrice: state.values.originalPrice,
						isSubmitting: state.isSubmitting,
					})}
				>
					{({ originalPrice, isSubmitting }) => (
						<ScanVoucherStepFooter
							variant={variant}
							step={step}
							voucherInfo={voucherInfo}
							scanError={scanError}
							isVerifying={isVerifying}
							originalPrice={originalPrice}
							isSubmitting={isSubmitting}
							onCancel={close}
							onBackToOptions={() => setStep("selection")}
							onRetry={handleScanRetry}
							onReset={handleReset}
							onNext={() => setStep("confirm")}
							onBack={() => setStep("details")}
							onConfirm={() => form.handleSubmit()}
						/>
					)}
				</form.Subscribe>
			)}
		</>
	);
}
