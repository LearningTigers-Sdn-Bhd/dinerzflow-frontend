import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import {
	AlertTriangle,
	Check,
	Loader2,
	QrCode,
	RefreshCw,
	Ticket,
	User,
	X,
} from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { UniversalScanner } from "@/components/scanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { cn } from "@/lib/utils";
import { redeemVoucherFn, verifyVoucherFn } from "@/server/api/vouchers";

interface ScanVoucherFormPayload {
	restaurantId: string;
}

type Step = "scan" | "details" | "confirm";

type ScanError = "limit_reached" | "generic" | null;

type VoucherInfo = {
	public_id: string;
	customer: { name: string; email: string; phone: string };
	voucher: {
		name: string;
		code: string;
		voucher_type: "percentage" | "fixed" | "free_items";
		value: string;
		description: string;
	};
	available_redemptions: number;
};

const extractPublicIdFromScan = (rawText: string) => {
	const text = rawText.trim();
	if (!text) return "";

	try {
		const parsedUrl = new URL(text);
		const segment = parsedUrl.pathname.split("/").filter(Boolean).pop();
		return segment?.trim() ?? "";
	} catch {
		const sanitized = text.split(/[?#]/)[0];
		const segment = sanitized.split("/").filter(Boolean).pop();
		return segment?.trim() ?? "";
	}
};

export function ScanVoucherForm({
	payload,
	close,
}: ModalContentProps<ScanVoucherFormPayload>) {
	const queryClient = useQueryClient();
	const [step, setStep] = useState<Step>("scan");
	const [isVerifying, setIsVerifying] = useState(false);
	const [voucherInfo, setVoucherInfo] = useState<VoucherInfo | null>(null);
	const [scanError, setScanError] = useState<ScanError>(null);
	const [scanKey, setScanKey] = useState(0);

	// useForm must be declared before handleScanResult so setFieldValue ref is stable
	const form = useForm({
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
						restaurantId: payload.restaurantId,
						publicId: value.publicId,
						originalPrice: value.originalPrice,
						finalPrice: value.finalPrice,
						discountedPrice: value.discountedPrice,
					},
				});

				if (result.success) {
					toast.success("Voucher redeemed successfully!");
					queryClient.invalidateQueries({
						queryKey: ["customers", "vouchers", payload.restaurantId],
					});
					queryClient.invalidateQueries({
						queryKey: ["analytics", payload.restaurantId],
					});
					close();
				} else {
					toast.error(result.message || "Redemption failed");
				}
			} catch (error) {
				console.error("Redeem error:", error);
				toast.error("Failed to redeem voucher");
			}
		},
	});

	const handleScanResult = useCallback(
		async (text: string) => {
			if (isVerifying || step !== "scan") return;

			setIsVerifying(true);

			try {
				const publicId = extractPublicIdFromScan(text);
				if (!publicId) throw new Error("Invalid QR Code");

				const result = await verifyVoucherFn({
					data: { restaurantId: payload.restaurantId, publicId },
				});

				if (result.success && result.data) {
					setVoucherInfo(result.data);
					form.setFieldValue("publicId", result.data.public_id);
					setScanError(null);
					setStep("details");
				} else {
					const msg = result.message ?? "";
					if (msg.toLowerCase().includes("maximum redemptions reached")) {
						// Distinct "reached limit" state — show error screen, do NOT restart scanner
						setScanError("limit_reached");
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
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[isVerifying, step, payload.restaurantId, form.setFieldValue],
	);

	const handleScanAnother = () => {
		setScanError(null);
		setIsVerifying(false);
		setScanKey((k) => k + 1);
	};

	const calculateAmounts = (ota: number) => {
		if (!voucherInfo) return;

		let discount = 0;
		const val = Number(voucherInfo.voucher.value || 0);

		if (voucherInfo.voucher.voucher_type === "percentage") {
			discount = ota * (val / 100);
		} else if (voucherInfo.voucher.voucher_type === "fixed") {
			discount = Math.min(ota, val);
		} else if (voucherInfo.voucher.voucher_type === "free_items") {
			discount = 0; // Free items don't have a monetary discount by default
		}

		const final = Math.max(0, ota - discount);

		form.setFieldValue("originalPrice", ota);
		form.setFieldValue("discountedPrice", Number(discount.toFixed(2)));
		form.setFieldValue("finalPrice", Number(final.toFixed(2)));
	};

	return (
		<div className="space-y-6 py-2">
			{/* Steps Progress */}
			<div className="flex items-center justify-between px-4">
				{[
					{ id: "scan", icon: QrCode, label: "Scan" },
					{ id: "details", icon: Ticket, label: "Amount" },
					{ id: "confirm", icon: Check, label: "Redeem" },
				].map((s, i) => (
					<div key={s.id} className="flex items-center">
						<div
							className={cn(
								"flex h-8 w-8 items-center justify-center rounded-md border-2 text-xs font-bold transition-colors",
								step === s.id
									? "border-primary bg-primary text-primary-foreground"
									: "border-muted text-muted-foreground",
							)}
						>
							<s.icon className="h-4 w-4" />
						</div>
						{i < 2 && <div className="mx-2 h-px w-8 bg-muted md:w-16" />}
					</div>
				))}
			</div>

			{step === "scan" && (
				<UniversalScanner
					key={scanKey}
					onScan={handleScanResult}
					isVerifying={isVerifying}
					verifyingText="Verifying Voucher"
					active={step === "scan" && !isVerifying}
					errorOverlay={
						scanError === "limit_reached" ? (
							<>
								<div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 ring-1 ring-destructive/20">
									<AlertTriangle className="h-7 w-7 text-destructive" />
								</div>
								<div className="space-y-1">
									<h3 className="text-sm font-bold tracking-tight">
										Voucher Limit Reached
									</h3>
									<p className="text-xs text-muted-foreground leading-relaxed">
										This voucher has reached its redemption limit. Please scan
										another voucher.
									</p>
								</div>
								<div className="flex w-full flex-col gap-2">
									<Button
										size="sm"
										className="w-full"
										onClick={handleScanAnother}
									>
										<RefreshCw className="mr-2 h-3.5 w-3.5" />
										Scan Another Voucher
									</Button>
									<Button
										variant="destructive"
										size="sm"
										className="w-full"
										onClick={close}
									>
										<X className="mr-2 h-3.5 w-3.5" />
										Cancel
									</Button>
								</div>
							</>
						) : null
					}
					footer={
						<Button
							variant="destructive"
							size="sm"
							className="w-full"
							onClick={close}
						>
							<X className="mr-2 h-4 w-4" />
							Cancel Scan
						</Button>
					}
				/>
			)}

			{step === "details" && voucherInfo && (
				<div className="space-y-4">
					<Card className="p-4 bg-muted/30 border-dashed">
						<div className="flex items-start gap-3">
							<div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
								<User className="h-5 w-5" />
							</div>
							<div>
								<p className="text-sm font-bold">{voucherInfo.customer.name}</p>
								<p className="text-xs text-muted-foreground">
									{voucherInfo.customer.phone}
								</p>
							</div>
						</div>
						<div className="mt-3 pt-3 border-t border-dashed flex items-center justify-between">
							<div className="flex flex-col">
								<span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
									Voucher
								</span>
								<span className="text-sm font-medium">
									{voucherInfo.voucher.name}
								</span>
							</div>
							<Badge variant="secondary" className="font-mono">
								{voucherInfo.voucher.code}
							</Badge>
						</div>
					</Card>

					<div className="space-y-4 pt-2">
						<div className="space-y-2">
							<Label htmlFor="ota">Original Transaction Amount (RM)</Label>
							<NumberInput
								id="ota"
								variant="float"
								step={0.01}
								min={0}
								autoFocus={voucherInfo.voucher.voucher_type !== "free_items"}
								disabled={voucherInfo.voucher.voucher_type === "free_items"}
								value={
									voucherInfo.voucher.voucher_type === "free_items"
										? 0
										: undefined
								}
								onChange={(val) => calculateAmounts(val ?? 0)}
								placeholder={
									voucherInfo.voucher.voucher_type === "free_items"
										? "N/A"
										: "0.00"
								}
							/>
							{voucherInfo.voucher.voucher_type === "free_items" && (
								<p className="text-xs text-muted-foreground italic">
									For free item redemptions, transaction amount is not required.
								</p>
							)}
						</div>

						<form.Subscribe
							selector={(state) => [
								state.values.discountedPrice,
								state.values.finalPrice,
							]}
						>
							{([discount, final]) => (
								<div className="grid grid-cols-2 gap-4">
									<div className="space-y-1">
										<Label className="text-xs text-muted-foreground">
											Discount Applied
										</Label>
										<div className="h-10 flex items-center px-3 rounded-md bg-muted/50 font-medium text-destructive">
											{voucherInfo.voucher.voucher_type === "free_items"
												? "FREE ITEM"
												: `- RM${discount}`}
										</div>
									</div>
									<div className="space-y-1">
										<Label className="text-xs text-muted-foreground">
											Final Payable
										</Label>
										<div className="h-10 flex items-center px-3 rounded-md bg-primary/10 font-bold text-primary">
											RM{final}
										</div>
									</div>
								</div>
							)}
						</form.Subscribe>
					</div>

					<div className="flex gap-2 pt-4">
						<Button
							variant="outline"
							className="flex-1"
							onClick={() => setStep("scan")}
						>
							Rescan
						</Button>
						<form.Subscribe selector={(state) => state.values.originalPrice}>
							{(ota) => (
								<Button
									className="flex-1"
									disabled={
										voucherInfo.voucher.voucher_type !== "free_items" &&
										ota <= 0
									}
									onClick={() => setStep("confirm")}
								>
									Next
								</Button>
							)}
						</form.Subscribe>
					</div>
				</div>
			)}

			{step === "confirm" && voucherInfo && (
				<div className="space-y-6">
					<div className="text-center space-y-2">
						<div className="mx-auto h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-600">
							<Check className="h-6 w-6" />
						</div>
						<h3 className="text-lg font-bold">Confirm Redemption</h3>
						<p className="text-sm text-muted-foreground px-6">
							Please confirm the transaction details before finalizing the
							redemption.
						</p>
					</div>

					<div className="rounded-lg border overflow-hidden">
						<div className="bg-muted/50 p-3 border-b flex justify-between items-center">
							<span className="text-xs font-bold uppercase text-muted-foreground">
								Summary
							</span>
							<Badge variant="outline">{voucherInfo.voucher.code}</Badge>
						</div>
						<div className="p-4 space-y-3">
							<div className="flex justify-between text-sm">
								<span className="text-muted-foreground">Customer</span>
								<span className="font-medium">{voucherInfo.customer.name}</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-muted-foreground">Subtotal</span>
								<span className="font-medium">
									RM{form.getFieldValue("originalPrice")}
								</span>
							</div>
							<div className="flex justify-between text-sm text-destructive">
								<span>Redemption</span>
								<span className="font-medium">
									{voucherInfo.voucher.voucher_type === "free_items"
										? "Free Item Claimed"
										: `- RM${form.getFieldValue("discountedPrice")}`}
								</span>
							</div>
							<div className="pt-2 border-t flex justify-between items-center">
								<span className="font-bold">Total Payable</span>
								<span className="text-lg font-bold text-primary">
									RM{form.getFieldValue("finalPrice")}
								</span>
							</div>
						</div>
					</div>

					<div className="flex gap-2">
						<Button
							variant="outline"
							className="flex-1"
							onClick={() => setStep("details")}
						>
							Back
						</Button>
						<form.Subscribe selector={(state) => state.isSubmitting}>
							{(isSubmitting) => (
								<Button
									className="flex-1"
									onClick={() => form.handleSubmit()}
									disabled={isSubmitting}
								>
									{isSubmitting ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Processing...
										</>
									) : (
										"Confirm Redeem"
									)}
								</Button>
							)}
						</form.Subscribe>
					</div>
				</div>
			)}
		</div>
	);
}
