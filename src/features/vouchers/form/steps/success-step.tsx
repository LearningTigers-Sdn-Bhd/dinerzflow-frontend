import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type ScannerState, withForm } from "../scan-voucher-context";

interface SuccessStepProps
	extends Pick<ScannerState, "voucherInfo" | "variant" | "redemptionData"> {}

export const SuccessStep = withForm({
	defaultValues: {
		publicId: "",
		originalPrice: 0,
		finalPrice: 0,
		discountedPrice: 0,
	},
	props: {} as SuccessStepProps,
	render: function RenderSuccess({ voucherInfo, variant, redemptionData }) {
		if (!voucherInfo || !redemptionData) return null;

		return (
			<div className={cn("space-y-6", variant === "inline" && "p-4 sm:p-5")}>
				<div className="space-y-2 text-center">
					<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-green-600">
						<CheckCircle2 className="h-10 w-10" />
					</div>
					<h3 className="font-bold text-2xl">Redemption Success!</h3>
					<p className="px-6 text-muted-foreground text-sm">
						The voucher has been successfully applied and recorded by the POS
						system.
					</p>
				</div>

				<div className="overflow-hidden rounded-xl border bg-background shadow-sm">
					<div className="flex items-center justify-between border-b bg-muted/50 p-4">
						<span className="font-bold text-muted-foreground text-xs uppercase tracking-wider">
							Final Record
						</span>
						<Badge variant="outline" className="font-mono">
							{voucherInfo.voucher.code}
						</Badge>
					</div>
					<div className="space-y-4 p-5">
						<div className="flex justify-between text-sm">
							<span className="font-medium text-muted-foreground">
								Customer
							</span>
							<span className="font-semibold">{voucherInfo.customer.name}</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="font-medium text-muted-foreground">
								Total Amount (POS)
							</span>
							<span className="font-semibold text-lg">
								RM{redemptionData.originalPrice.toFixed(2)}
							</span>
						</div>
						<div className="flex justify-between text-destructive text-sm">
							<span className="font-medium">Discount Applied</span>
							<span className="font-bold">
								- RM{redemptionData.discountedPrice.toFixed(2)}
							</span>
						</div>
						<div className="mt-2 flex items-center justify-between border-t pt-4">
							<span className="font-bold text-lg">Final Paid</span>
							<span className="font-extrabold text-3xl text-primary">
								RM{redemptionData.finalPrice.toFixed(2)}
							</span>
						</div>
					</div>
				</div>
			</div>
		);
	},
});
