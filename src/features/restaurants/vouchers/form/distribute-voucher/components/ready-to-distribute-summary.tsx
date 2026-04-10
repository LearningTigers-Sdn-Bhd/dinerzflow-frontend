import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { VoucherScenarioSummary } from "../models";

export function ReadyToDistributeSummary({
	summary,
	formatSummaryParts,
}: {
	summary: VoucherScenarioSummary[];
	formatSummaryParts: (parts: string[]) => string;
}) {
	return (
		<div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 px-4 py-3">
			<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10">
				<ChevronRight className="h-4 w-4 text-primary" />
			</div>
			<div className="min-w-0 flex-1">
				<p className="text-sm font-semibold text-foreground">
					Ready to distribute
				</p>
				<div className="mt-1 space-y-1">
					{summary.map((item) => (
						<div
							key={item.voucher.public_id}
							className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
						>
							<Badge variant="outline" className="rounded-md font-medium">
								{item.voucher.name}
							</Badge>
							<span>
								{item.detailParts.length > 0
									? `${formatSummaryParts(item.detailParts)}.`
									: "No customers are eligible in current selection."}
							</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
