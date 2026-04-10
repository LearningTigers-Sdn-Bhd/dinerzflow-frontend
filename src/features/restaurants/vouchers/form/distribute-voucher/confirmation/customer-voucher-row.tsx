import { memo } from "react";
import { LuTicketCheck } from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { DistributionCell } from "../utils/distribution-allocation";
import { getDistributionCellMeta } from "./distribution-status-meta";

function CustomerVoucherRowBase({
	cell,
	onToggle,
}: {
	cell: DistributionCell;
	onToggle: (cell: DistributionCell, checked: boolean) => void;
}) {
	const cellMeta = getDistributionCellMeta(cell.status);

	return (
		<div
			className={cn(
				"flex items-center gap-3 px-4 py-3",
				cellMeta.rowClassName,
				(cell.disabled || cell.locked) && "opacity-70",
			)}
		>
			<Checkbox
				checked={cell.checked}
				disabled={cell.disabled || cell.locked}
				onCheckedChange={(checked) => onToggle(cell, !!checked)}
				className={cellMeta.checkboxClassName}
			/>
			<div className="flex min-w-0 flex-1 items-center justify-between gap-2">
				<div className="min-w-0">
					<p className="truncate font-medium text-sm">{cell.voucher.name}</p>
					<p className="truncate font-mono text-muted-foreground text-xs">
						{cell.voucher.code}
					</p>
				</div>
				<div className="flex items-center gap-2">
					<Badge variant={cellMeta.variant}>
						{cell.status === "linked" ? (
							<LuTicketCheck className="h-3.5 w-3.5" />
						) : null}
						{cellMeta.label}
					</Badge>
				</div>
			</div>
		</div>
	);
}

export const CustomerVoucherRow = memo(CustomerVoucherRowBase);
