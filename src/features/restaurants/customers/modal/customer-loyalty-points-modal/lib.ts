import type { CustomerLoyaltyPointsTransaction } from "@/server/api/customers";

export const numberFormatter = new Intl.NumberFormat();

export function formatEventLabel(event: unknown) {
	if (typeof event !== "string" || event.length === 0) return null;

	return event
		.split("_")
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(" ");
}

export function getSignedPoints(transaction: CustomerLoyaltyPointsTransaction) {
	if (transaction.transaction_type === "earned") {
		return `+${numberFormatter.format(transaction.points)}`;
	}

	if (
		transaction.transaction_type === "redeemed" ||
		transaction.transaction_type === "expired"
	) {
		return `-${numberFormatter.format(transaction.points)}`;
	}

	const delta = transaction.metadata.points_delta;
	if (typeof delta === "number" && delta !== 0) {
		return `${delta > 0 ? "+" : ""}${numberFormatter.format(delta)}`;
	}

	return numberFormatter.format(transaction.points);
}

export function getPointsClassName(
	transaction: CustomerLoyaltyPointsTransaction,
) {
	if (transaction.transaction_type === "earned") return "text-emerald-600";
	if (
		transaction.transaction_type === "redeemed" ||
		transaction.transaction_type === "expired"
	) {
		return "text-rose-600";
	}

	const delta = transaction.metadata.points_delta;
	if (typeof delta === "number") {
		if (delta > 0) return "text-emerald-600";
		if (delta < 0) return "text-rose-600";
	}

	return "text-foreground";
}

export function getTransactionLabel(transactionType: string) {
	return transactionType.charAt(0).toUpperCase() + transactionType.slice(1);
}
