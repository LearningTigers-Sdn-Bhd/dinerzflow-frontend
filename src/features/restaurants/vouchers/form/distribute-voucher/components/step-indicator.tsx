import { ChevronRight, Ticket, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DistributeVoucherStep } from "../models";

const STEPS = [
	{ id: 1 as const, icon: Ticket, label: "Vouchers" },
	{ id: 2 as const, icon: Users, label: "Customers" },
	{ id: 3 as const, icon: ChevronRight, label: "Confirm" },
];

export function DistributeVoucherStepIndicator({
	step,
}: {
	step: DistributeVoucherStep;
}) {
	return (
		<div className="flex items-center justify-center px-6 pt-1 pb-4">
			<div className="flex w-full max-w-sm items-center">
				{STEPS.map((item, index) => (
					<div key={item.id} className="flex flex-1 items-center">
						<div className="flex flex-shrink-0 flex-col items-center gap-1">
							<div
								className={cn(
									"flex h-8 w-8 items-center justify-center rounded-md border-2 font-bold text-xs transition-colors",
									step === item.id
										? "border-primary bg-primary text-primary-foreground"
										: step > item.id
											? "border-primary/40 bg-primary/10 text-primary"
											: "border-muted text-muted-foreground",
								)}
							>
								<item.icon className="h-4 w-4" />
							</div>
							<span
								className={cn(
									"hidden whitespace-nowrap font-medium text-xs sm:block",
									step === item.id
										? "text-foreground"
										: "text-muted-foreground",
								)}
							>
								{item.label}
							</span>
						</div>
						{index < STEPS.length - 1 ? (
							<div className="mx-3 h-px flex-1 bg-muted" />
						) : null}
					</div>
				))}
			</div>
		</div>
	);
}
