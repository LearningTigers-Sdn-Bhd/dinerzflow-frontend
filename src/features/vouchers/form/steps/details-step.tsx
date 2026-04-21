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
							<span className="font-mono text-[10px] text-muted-foreground uppercase">
								ID: {voucherInfo.code.slice(0, 4)}-{voucherInfo.code.slice(4)}
							</span>
						</div>
					</div>
				</Card>

				<div className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="ota" className="font-bold text-sm">
							Total Spent (RM)
						</Label>
						<NumberInput
							id="ota"
							variant="float"
							inputMode="decimal"
							step={0.01}
							min={0}
							autoFocus={!isFreeItem}
							disabled={isFreeItem}
							value={isFreeItem ? 0 : undefined}
							onChange={(val) => onCalculate(val ?? 0)}
							placeholder={isFreeItem ? "N/A" : "0.00"}
							className="h-12 font-medium text-lg"
						/>
						{isFreeItem && (
							<p className="text-muted-foreground text-xs italic">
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
									<Label className="font-bold text-muted-foreground text-xs uppercase tracking-wider">
										Discount Applied
									</Label>
									<div className="flex h-12 items-center rounded-md border border-destructive/10 bg-destructive/5 px-4 font-bold text-destructive text-lg">
										{voucherInfo.voucher.voucher_type === "free_items"
											? "FREE ITEM"
											: `- RM${discount}`}
									</div>
								</div>
								<div className="space-y-1.5">
									<Label className="font-bold text-muted-foreground text-xs uppercase tracking-wider">
										Final Spent (After Discount) (RM)
									</Label>
									<div className="flex h-12 items-center rounded-md border border-primary/20 bg-primary/10 px-4 font-bold text-lg text-primary">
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
