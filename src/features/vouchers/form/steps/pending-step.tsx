import { Loader2, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { type ScannerState, withForm } from "../scan-voucher-context";

interface PendingStepProps
	extends Pick<ScannerState, "voucherInfo" | "variant"> {}

export const PendingStep = withForm({
	defaultValues: {
		publicId: "",
		originalPrice: 0,
		finalPrice: 0,
		discountedPrice: 0,
	},
	props: {} as PendingStepProps,
	render: function RenderPending({ voucherInfo, variant }) {
		if (!voucherInfo) return null;

		return (
			<div className={cn("space-y-6", variant === "inline" && "p-4 sm:p-5")}>
				<Card className="border-dashed bg-muted/30 p-5 shadow-none">
					<div className="flex items-start gap-4">
						<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
							<User className="h-6 w-6" />
						</div>
						<div className="min-w-0 flex-1">
							<p className="truncate font-bold text-base">
								{voucherInfo.customer.name}
							</p>
							<p className="text-muted-foreground text-sm">
								{voucherInfo.customer.phone}
							</p>
						</div>
					</div>
					<div className="mt-4 flex flex-col justify-between gap-3 border-t border-dashed pt-4 sm:flex-row sm:items-center">
						<div className="flex flex-col">
							<span className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider">
								Voucher Name
							</span>
							<span className="font-semibold text-primary text-sm">
								{voucherInfo.voucher.name}
							</span>
						</div>
						<div className="flex flex-col gap-1 sm:items-end">
							<Badge
								variant="secondary"
								className="px-2 py-0 font-mono text-xs"
							>
								{voucherInfo.voucher.code}
							</Badge>
						</div>
					</div>
				</Card>

				<div className="flex flex-col items-center justify-center space-y-4 py-8 text-center">
					<div className="relative">
						<div className="absolute -inset-4 animate-pulse rounded-full bg-primary/10" />
						<Loader2 className="h-10 w-10 animate-spin text-primary" />
					</div>
					<div className="space-y-1">
						<h3 className="font-bold text-lg">Waiting for POS system</h3>
						<p className="max-w-[240px] text-muted-foreground text-sm">
							Please complete the transaction on your POS terminal to apply the
							discount.
						</p>
					</div>
				</div>
			</div>
		);
	},
});
