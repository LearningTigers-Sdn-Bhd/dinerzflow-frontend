import { Check, QrCode, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Step } from "../scan-voucher-context";

interface ProgressStepperProps {
	step: Step;
}

const STAGES = [
	{
		id: ["selection", "scan", "manual"] as const,
		icon: QrCode,
		label: "Verify",
	},
	{ id: ["details"] as const, icon: Ticket, label: "Amount" },
	{ id: ["confirm"] as const, icon: Check, label: "Confirm" },
];

export function ProgressStepper({ step }: ProgressStepperProps) {
	const currentIndex = step === "details" ? 1 : step === "confirm" ? 2 : 0;
	const progress = ((currentIndex + 1) / STAGES.length) * 100;

	return (
		<div className="mb-5 space-y-3 px-2 sm:px-4">
			<div className="overflow-hidden rounded-full bg-muted">
				<div
					className="h-2 rounded-full bg-primary transition-all duration-300"
					style={{ width: `${progress}%` }}
				/>
			</div>
			<div className="grid grid-cols-3 gap-2">
				{STAGES.map((stage, index) => {
					const isActive = index === currentIndex;
					const isCompleted = index < currentIndex;
					return (
						<div
							key={stage.label}
							className={cn(
								"flex items-center justify-center gap-2 rounded-md border px-2 py-2 text-xs font-semibold",
								isActive && "border-primary bg-primary/10 text-primary",
								isCompleted && "border-primary/40 bg-primary/5 text-primary",
								!isActive && !isCompleted && "text-muted-foreground",
							)}
						>
							<stage.icon className="h-3.5 w-3.5" />
							<span>{stage.label}</span>
						</div>
					);
				})}
			</div>
		</div>
	);
}
