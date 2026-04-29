import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Step } from "../scan-voucher-context";

interface StepActionsFooterProps {
	step: Step;
	variant: "inline" | "modal";
	isVerifying?: boolean;
	isSubmitting?: boolean;
	canProceed?: boolean;
	retryLabel?: "Scan Another" | "Try Again" | null;
	onCancel?: () => void;
	onBackToOptions?: () => void;
	onRetry?: () => void;
	onReset?: () => void;
	onNext?: () => void;
	onBack?: () => void;
	onConfirm?: () => void;
	className?: string;
}

export function StepActionsFooter({
	step,
	variant,
	isVerifying = false,
	isSubmitting = false,
	canProceed = true,
	retryLabel = null,
	onCancel,
	onBackToOptions,
	onRetry,
	onReset,
	onNext,
	onBack,
	onConfirm,
	className,
}: StepActionsFooterProps) {
	if (step === "selection") {
		if (variant !== "modal") return null;
		return (
			<Button variant="outline" onClick={onCancel} className="w-full">
				Cancel
			</Button>
		);
	}

	if (step === "scan" || step === "manual") {
		if (variant === "modal") {
			return (
				<Button
					variant="outline"
					onClick={onBackToOptions}
					disabled={isVerifying}
					className="w-full"
				>
					Back to Options
				</Button>
			);
		}

		return (
			<div
				className={cn(
					"flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between",
					className,
				)}
			>
				<Button
					variant="outline"
					onClick={onBackToOptions}
					disabled={isVerifying}
					className="w-full lg:w-auto"
				>
					Back to Options
				</Button>
				{retryLabel ? (
					<Button
						variant="secondary"
						onClick={onRetry}
						disabled={isVerifying}
						className="w-full lg:w-auto"
					>
						{retryLabel}
					</Button>
				) : (
					<div className="hidden lg:block" />
				)}
			</div>
		);
	}

	if (step === "details") {
		return (
			<div
				className={cn(
					variant === "modal"
						? "grid grid-cols-2 gap-2"
						: "flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between",
					className,
				)}
			>
				<Button
					variant="outline"
					className={cn(
						variant === "modal" ? "h-11 w-full" : "w-full lg:w-auto",
					)}
					onClick={onReset}
				>
					Reset
				</Button>
				<Button
					className={cn(
						"font-bold",
						variant === "modal" ? "h-11 w-full" : "w-full lg:w-auto",
					)}
					disabled={!canProceed}
					onClick={onNext}
				>
					Next
				</Button>
			</div>
		);
	}

	if (step === "confirm") {
		return (
			<div
				className={cn(
					variant === "modal"
						? "grid grid-cols-2 gap-2"
						: "flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between",
					className,
				)}
			>
				<Button
					variant="outline"
					className={cn(
						variant === "modal" ? "h-11 w-full" : "w-full lg:w-auto",
					)}
					onClick={onBack}
				>
					Back
				</Button>
				<Button
					className={cn(
						"font-bold",
						variant === "modal" ? "h-11 w-full" : "w-full lg:w-auto",
					)}
					type="button"
					onClick={onConfirm}
					disabled={isSubmitting}
				>
					{isSubmitting ? (
						<>
							<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							Processing...
						</>
					) : (
						"Confirm"
					)}
				</Button>
			</div>
		);
	}

	if (step === "pos_pending") {
		return (
			<div className={cn("flex w-full", className)}>
				<Button
					variant="outline"
					className="w-full"
					onClick={onReset}
					disabled={isSubmitting}
				>
					Cancel & Reset
				</Button>
			</div>
		);
	}

	if (step === "pos_success") {
		return (
			<div className={cn("flex w-full", className)}>
				<Button
					variant="default"
					className="w-full font-bold"
					onClick={onReset}
				>
					Done
				</Button>
			</div>
		);
	}

	return null;
}
