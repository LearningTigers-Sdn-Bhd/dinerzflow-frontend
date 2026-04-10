import type { Customer } from "@/server/api/customers/schema";
import type { Voucher } from "@/server/api/vouchers/schema";

export type DistributionCellStatus =
	| "linked"
	| "sending"
	| "skipped"
	| "unavailable";

export interface DistributionCell {
	key: string;
	customer: Customer;
	voucher: Voucher;
	status: DistributionCellStatus;
	checked: boolean;
	locked: boolean;
	disabled: boolean;
}

export interface VoucherDistributionCounts {
	sendingCount: number;
	skippedCount: number;
	reminderCount: number;
}

export type ManualSelectionMap = Map<string, boolean>;

export function buildCellKey(customerId: string, voucherId: string) {
	return `${customerId}::${voucherId}`;
}

function isCustomerLinkedToVoucher(
	ownedVoucherCodes: Set<string>,
	voucher: Voucher,
) {
	return (
		ownedVoucherCodes.has(voucher.code) ||
		ownedVoucherCodes.has(voucher.public_id) ||
		ownedVoucherCodes.has(String(voucher.id))
	);
}

export function getVoucherRemaining(voucher: Voucher) {
	if (!voucher.is_limited) return Number.POSITIVE_INFINITY;

	if (typeof voucher.available_count === "number") {
		return Math.max(voucher.available_count, 0);
	}

	if (typeof voucher.count_limit === "number") {
		return Math.max(voucher.count_limit, 0);
	}

	return 0;
}

export function buildDistributionMatrix({
	customers,
	vouchers,
	ownershipMap,
	manualSelections,
}: {
	customers: Customer[];
	vouchers: Voucher[];
	ownershipMap: Map<string, string[]>;
	manualSelections: ManualSelectionMap;
}) {
	const rowsByCustomer = new Map<string, DistributionCell[]>();

	for (const customer of customers) {
		rowsByCustomer.set(customer.public_id, []);
	}

	for (const voucher of vouchers) {
		const remaining = getVoucherRemaining(voucher);
		const isUnlimited = !Number.isFinite(remaining);
		let currentlySending = 0;

		for (const customer of customers) {
			const key = buildCellKey(customer.public_id, voucher.public_id);
			const owned = new Set(ownershipMap.get(customer.public_id) ?? []);
			const isLinked = isCustomerLinkedToVoucher(owned, voucher);

			if (isLinked) {
				rowsByCustomer.get(customer.public_id)?.push({
					key,
					customer,
					voucher,
					status: "linked",
					checked: true,
					locked: true,
					disabled: true,
				});
				continue;
			}

			if (!isUnlimited && remaining <= 0) {
				rowsByCustomer.get(customer.public_id)?.push({
					key,
					customer,
					voucher,
					status: "unavailable",
					checked: false,
					locked: false,
					disabled: true,
				});
				continue;
			}

			const manual = manualSelections.get(key);
			const wantsChecked =
				typeof manual === "boolean" ? manual : currentlySending < remaining;

			const canCheck = isUnlimited || currentlySending < remaining;
			const checked = wantsChecked && canCheck;

			if (checked) {
				currentlySending += 1;
			}

			rowsByCustomer.get(customer.public_id)?.push({
				key,
				customer,
				voucher,
				status: checked ? "sending" : "skipped",
				checked,
				locked: false,
				disabled: false,
			});
		}
	}

	return rowsByCustomer;
}

export function getVoucherSendingCount(
	matrix: Map<string, DistributionCell[]>,
	voucherId: string,
	excludeCustomerId?: string,
) {
	let count = 0;

	for (const [customerId, cells] of matrix.entries()) {
		if (excludeCustomerId && customerId === excludeCustomerId) continue;

		for (const cell of cells) {
			if (
				cell.voucher.public_id === voucherId &&
				cell.status === "sending" &&
				cell.checked
			) {
				count += 1;
			}
		}
	}

	return count;
}

export function buildVoucherDistributionCountsById(
	matrix: Map<string, DistributionCell[]>,
) {
	const countsByVoucherId = new Map<string, VoucherDistributionCounts>();

	for (const cells of matrix.values()) {
		for (const cell of cells) {
			const current = countsByVoucherId.get(cell.voucher.public_id) ?? {
				sendingCount: 0,
				skippedCount: 0,
				reminderCount: 0,
			};

			if (cell.status === "linked") {
				current.reminderCount += 1;
			} else if (cell.status === "sending") {
				current.sendingCount += 1;
			} else {
				current.skippedCount += 1;
			}

			countsByVoucherId.set(cell.voucher.public_id, current);
		}
	}

	return countsByVoucherId;
}
