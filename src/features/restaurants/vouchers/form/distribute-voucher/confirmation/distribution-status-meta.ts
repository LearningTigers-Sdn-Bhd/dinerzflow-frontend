import type { BadgeVariant } from "@/components/ui/badge";
import type { DistributionCellStatus } from "../utils/distribution-allocation";

interface SummaryBadgeItem {
	label: string;
	variant: BadgeVariant;
}

export function getCustomerSummaryBadges({
	linkedCount,
	sendingCount,
	skippedCount,
}: {
	linkedCount: number;
	sendingCount: number;
	skippedCount: number;
}): SummaryBadgeItem[] {
	return [
		{
			label: `${linkedCount} linked`,
			variant: "warning",
		},
		{
			label: `${sendingCount} sending`,
			variant: "success",
		},
		{
			label: `${skippedCount} skipped`,
			variant: "destructive",
		},
	];
}

interface DistributionCellMeta {
	label: string;
	variant: BadgeVariant;
	rowClassName: string;
	checkboxClassName: string;
}

const DISTRIBUTION_CELL_META: Record<
	DistributionCellStatus,
	DistributionCellMeta
> = {
	linked: {
		label: "Linked",
		variant: "warning",
		rowClassName: "bg-warning/10",
		checkboxClassName:
			"border-warning/40 data-checked:border-warning data-checked:bg-warning data-checked:text-foreground",
	},
	sending: {
		label: "Sending",
		variant: "success",
		rowClassName: "bg-success/10",
		checkboxClassName:
			"border-success/45 data-checked:border-success data-checked:bg-success data-checked:text-foreground",
	},
	skipped: {
		label: "Skipped",
		variant: "destructive",
		rowClassName: "bg-destructive/10",
		checkboxClassName:
			"border-destructive/45 data-checked:border-destructive data-checked:bg-destructive data-checked:text-destructive-foreground",
	},
	unavailable: {
		label: "Unavailable",
		variant: "destructive",
		rowClassName: "bg-destructive/10",
		checkboxClassName:
			"border-destructive/45 data-checked:border-destructive data-checked:bg-destructive data-checked:text-destructive-foreground",
	},
};

export function getDistributionCellMeta(status: DistributionCellStatus) {
	return DISTRIBUTION_CELL_META[status];
}
