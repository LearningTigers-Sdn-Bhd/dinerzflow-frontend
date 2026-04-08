import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { type ScannerState, withForm } from "../scan-voucher-context";

interface ConfirmStepProps
	extends Pick<ScannerState, "voucherInfo" | "variant"> {}

export const ConfirmStep = withForm({
	defaultValues: {
		publicId: "",
		originalPrice: 0,
		finalPrice: 0,
		discountedPrice: 0,
	},
	props: {} as ConfirmStepProps,
	render: function RenderConfirm({ form, voucherInfo, variant }) {
		if (!voucherInfo) return null;

		return (
			<div
				className={variant === "inline" ? "space-y-6 p-4 sm:p-5" : "space-y-6"}
			>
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

				<div className="rounded-lg border shadow-sm overflow-hidden bg-background">
					<div className="bg-muted/50 p-3 border-b flex justify-between items-center">
						<span className="text-xs font-bold uppercase text-muted-foreground tracking-wider">
							Summary
						</span>
						<Badge variant="outline" className="font-mono">
							{voucherInfo.voucher.code}
						</Badge>
					</div>
					<div className="p-4 space-y-3">
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground font-medium">
								Customer
							</span>
							<span className="font-semibold">{voucherInfo.customer.name}</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground font-medium">
								Voucher Code
							</span>
							<span className="font-mono font-bold text-primary">
								{voucherInfo.code.slice(0, 4)}-{voucherInfo.code.slice(4)}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-muted-foreground font-medium">
								Subtotal
							</span>
							<span className="font-semibold">
								RM{form.getFieldValue("originalPrice")}
							</span>
						</div>
						<div className="flex justify-between text-sm text-destructive">
							<span className="font-medium">Redemption</span>
							<span className="font-bold">
								{voucherInfo.voucher.voucher_type === "free_items"
									? "Free Item Claimed"
									: `- RM${form.getFieldValue("discountedPrice")}`}
							</span>
						</div>
						<div className="pt-3 mt-1 border-t flex justify-between items-center">
							<span className="font-bold text-base">Total Payable</span>
							<span className="text-2xl font-extrabold text-primary">
								RM{form.getFieldValue("finalPrice")}
							</span>
						</div>
					</div>
				</div>
			</div>
		);
	},
});
