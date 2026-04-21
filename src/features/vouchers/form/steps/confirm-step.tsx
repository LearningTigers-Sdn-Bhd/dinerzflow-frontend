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
				<div className="space-y-2 text-center">
					<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10 text-green-600">
						<Check className="h-6 w-6" />
					</div>
					<h3 className="font-bold text-lg">Confirm Redemption</h3>
					<p className="px-6 text-muted-foreground text-sm">
						Please confirm the transaction details before finalizing the
						redemption.
					</p>
				</div>

				<div className="overflow-hidden rounded-lg border bg-background shadow-sm">
					<div className="flex items-center justify-between border-b bg-muted/50 p-3">
						<span className="font-bold text-muted-foreground text-xs uppercase tracking-wider">
							Summary
						</span>
						<Badge variant="outline" className="font-mono">
							{voucherInfo.voucher.code}
						</Badge>
					</div>
					<div className="space-y-3 p-4">
						<div className="flex justify-between text-sm">
							<span className="font-medium text-muted-foreground">
								Customer
							</span>
							<span className="font-semibold">{voucherInfo.customer.name}</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="font-medium text-muted-foreground">
								Voucher Code
							</span>
							<span className="font-bold font-mono text-primary">
								{voucherInfo.code.slice(0, 4)}-{voucherInfo.code.slice(4)}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="font-medium text-muted-foreground">
								Total Spent
							</span>
							<span className="font-semibold">
								RM{form.getFieldValue("originalPrice")}
							</span>
						</div>
						<div className="flex justify-between text-destructive text-sm">
							<span className="font-medium">Redemption</span>
							<span className="font-bold">
								{voucherInfo.voucher.voucher_type === "free_items"
									? "Free Item Claimed"
									: `- RM${form.getFieldValue("discountedPrice")}`}
							</span>
						</div>
						<div className="mt-1 flex items-center justify-between border-t pt-3">
							<span className="font-bold text-base">
								Final Spent (After Discount)
							</span>
							<span className="font-extrabold text-2xl text-primary">
								RM{form.getFieldValue("finalPrice")}
							</span>
						</div>
					</div>
				</div>
			</div>
		);
	},
});
