import { User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { cn } from "@/lib/utils";
import { type ScannerState, withForm } from "../scan-voucher-context";

interface DetailsStepProps
	extends Pick<ScannerState, "voucherInfo" | "variant"> {
	onCalculate: (amount: number) => void;
}

export const DetailsStep = withForm({
	defaultValues: {
		publicId: "",
		originalPrice: 0,
		finalPrice: 0,
		discountedPrice: 0,
	},
	props: {} as DetailsStepProps,
	render: function RenderDetails({ form, voucherInfo, onCalculate, variant }) {
		if (!voucherInfo) return null;

		const isFreeItem = voucherInfo.voucher.voucher_type === "free_items";

		return (
			<div className={cn("space-y-6", variant === "inline" && "p-4 sm:p-5")}>
				<Card className="p-5 bg-muted/30 border-dashed shadow-none">
					<div className="flex items-start gap-4">
						<div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
							<User className="h-6 w-6" />
						</div>
						<div className="flex-1 min-w-0">
							<p className="text-base font-bold truncate">
								{voucherInfo.customer.name}
							</p>
							<p className="text-sm text-muted-foreground">
								{voucherInfo.customer.phone}
							</p>
						</div>
					</div>
					<div className="mt-4 pt-4 border-t border-dashed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
						<div className="flex flex-col">
							<span className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">
								Voucher Name
							</span>
							<span className="text-sm font-semibold text-primary">
								{voucherInfo.voucher.name}
							</span>
						</div>
						<div className="flex flex-col sm:items-end gap-1">
							<Badge
								variant="secondary"
								className="font-mono text-xs px-2 py-0"
							>
								{voucherInfo.voucher.code}
							</Badge>
							<span className="text-[10px] font-mono text-muted-foreground uppercase">
								ID: {voucherInfo.code.slice(0, 4)}-{voucherInfo.code.slice(4)}
							</span>
						</div>
					</div>
				</Card>

				<div className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="ota" className="text-sm font-bold">
							Original Transaction Amount (RM)
						</Label>
						<NumberInput
							id="ota"
							variant="float"
							step={0.01}
							min={0}
							autoFocus={!isFreeItem}
							disabled={isFreeItem}
							value={isFreeItem ? 0 : undefined}
							onChange={(val) => onCalculate(val ?? 0)}
							placeholder={isFreeItem ? "N/A" : "0.00"}
							className="h-12 text-lg font-medium"
						/>
						{isFreeItem && (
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
							<div
								className={cn(
									"grid gap-4",
									variant === "inline"
										? "grid-cols-2"
										: "grid-cols-1 sm:grid-cols-2",
								)}
							>
								<div className="space-y-1.5">
									<Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
										Discount Applied
									</Label>
									<div className="h-12 flex items-center px-4 rounded-md bg-destructive/5 border border-destructive/10 font-bold text-destructive text-lg">
										{voucherInfo.voucher.voucher_type === "free_items"
											? "FREE ITEM"
											: `- RM${discount}`}
									</div>
								</div>
								<div className="space-y-1.5">
									<Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
										Final Payable
									</Label>
									<div className="h-12 flex items-center px-4 rounded-md bg-primary/10 border border-primary/20 font-bold text-primary text-lg">
										RM{final}
									</div>
								</div>
							</div>
						)}
					</form.Subscribe>
				</div>
			</div>
		);
	},
});
