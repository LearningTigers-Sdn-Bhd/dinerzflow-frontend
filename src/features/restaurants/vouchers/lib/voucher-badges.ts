import type { BadgeMeta } from "@/lib/badge-variants";

export function getVoucherVisibilityBadgeMeta(isArchived: boolean): BadgeMeta {
	return isArchived
		? { label: "Archived", variant: "info" }
		: { label: "Visible", variant: "success" };
}

export function getVoucherActiveStatusBadgeMeta(isActive: boolean): BadgeMeta {
	return isActive
		? { label: "Running", variant: "success" }
		: { label: "Closed", variant: "warning" };
}

export function getVoucherRemainingBadgeMeta(
	available: number,
	countLimit: number | null,
): BadgeMeta {
	if (available <= 0) {
		return { label: "No Stocks", variant: "destructive" };
	}

	if (countLimit && countLimit > 0 && available / countLimit <= 0.1) {
		return { label: String(available), variant: "warning" };
	}

	return { label: String(available), variant: "info" };
}

export function getVoucherUnlimitedBadgeMeta(): BadgeMeta {
	return { label: "Unlimited", variant: "success" };
}

export function getVoucherNoStocksBadgeMeta(): BadgeMeta {
	return { label: "No Stocks", variant: "destructive" };
}

export function getVoucherTotalBadgeMeta(
	isLimited: boolean,
	countLimit: number | null,
): BadgeMeta {
	if (!isLimited) {
		return { label: "Unlimited", variant: "success" };
	}

	return { label: String(countLimit ?? 0), variant: "info" };
}
