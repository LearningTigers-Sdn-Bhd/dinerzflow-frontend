import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import type { DistributeVoucherStep } from "../models";

function FooterSummary({
	count,
	label,
	onClear,
}: {
	count: number;
	label: string;
	onClear?: () => void;
}) {
	return (
		<div className="hidden min-w-0 items-center gap-3 font-medium text-muted-foreground text-xs md:flex">
			<span>
				<span className="font-semibold text-foreground">{count}</span> {label}
			</span>
			{onClear ? (
				<>
					<span className="text-border">·</span>
					<button
						type="button"
						className="underline transition-colors hover:text-foreground"
						onClick={onClear}
					>
						Clear
					</button>
				</>
			) : null}
		</div>
	);
}

export function DistributeVoucherFooter({
	step,
	voucherCount,
	customerCount,
	isSubmitting,
	onClose,
	onStepChange,
	onClearVouchers,
	onClearCustomers,
	onConfirm,
}: {
	step: DistributeVoucherStep;
	voucherCount: number;
	customerCount: number;
	isSubmitting: boolean;
	onClose: () => void;
	onStepChange: (step: DistributeVoucherStep) => void;
	onClearVouchers: () => void;
	onClearCustomers: () => void;
	onConfirm: () => void;
}) {
	if (step === 1) {
		return (
			<DialogFooter className="flex shrink-0 items-center justify-between border-t bg-muted/30 p-4">
				<FooterSummary
					count={voucherCount}
					label={`voucher${voucherCount !== 1 ? "s" : ""} selected`}
					onClear={voucherCount > 0 ? onClearVouchers : undefined}
				/>
				<div className="flex w-full items-center justify-end gap-3 md:w-auto">
					<Button type="button" variant="outline" onClick={onClose}>
						Cancel
					</Button>
					<Button
						onClick={() => onStepChange(2)}
						disabled={voucherCount === 0}
						className="font-semibold"
					>
						Next
						<ChevronRight className="ml-1 h-4 w-4" />
					</Button>
				</div>
			</DialogFooter>
		);
	}

	if (step === 2) {
		return (
			<DialogFooter className="flex shrink-0 items-center justify-between border-t bg-muted/30 p-4">
				<FooterSummary
					count={customerCount}
					label={`customer${customerCount !== 1 ? "s" : ""} selected`}
					onClear={customerCount > 0 ? onClearCustomers : undefined}
				/>
				<div className="flex w-full items-center justify-end gap-3 md:w-auto">
					<Button
						type="button"
						variant="outline"
						onClick={() => onStepChange(1)}
					>
						<ChevronLeft className="mr-1 h-4 w-4" />
						Previous
					</Button>
					<Button
						onClick={() => onStepChange(3)}
						disabled={customerCount === 0}
						className="font-semibold"
					>
						Next
						<ChevronRight className="ml-1 h-4 w-4" />
					</Button>
				</div>
			</DialogFooter>
		);
	}

	return (
		<DialogFooter className="flex shrink-0 items-center justify-between border-t bg-muted/30 p-4">
			<div className="hidden min-w-0 items-center gap-3 font-medium text-muted-foreground text-xs md:flex">
				<span>
					<span className="font-semibold text-foreground">{voucherCount}</span>{" "}
					voucher
					{voucherCount !== 1 ? "s" : ""}
				</span>
				<span className="text-border">·</span>
				<span>
					<span className="font-semibold text-foreground">{customerCount}</span>{" "}
					customer
					{customerCount !== 1 ? "s" : ""}
				</span>
			</div>
			<div className="flex w-full items-center justify-end gap-3 md:w-auto">
				<Button
					type="button"
					variant="outline"
					onClick={() => onStepChange(2)}
					disabled={isSubmitting}
				>
					<ChevronLeft className="mr-1 h-4 w-4" />
					Back
				</Button>
				<Button
					onClick={onConfirm}
					disabled={isSubmitting}
					className="font-semibold"
				>
					<Check className="h-4 w-4" />
					{isSubmitting ? "Distributing…" : "Confirm Distribute"}
				</Button>
			</div>
		</DialogFooter>
	);
}
