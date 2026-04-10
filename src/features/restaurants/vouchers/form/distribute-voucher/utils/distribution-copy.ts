export function pluralize(word: string, count: number) {
	return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function joinWithAnd(parts: string[]) {
	if (parts.length <= 1) return parts[0] ?? "";
	if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;

	return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

export function buildVoucherScenarioDetailParts({
	sendingCount,
	skippedCount,
	reminderCount,
}: {
	sendingCount: number;
	skippedCount: number;
	reminderCount: number;
}) {
	return [
		sendingCount > 0
			? `${pluralize("customer", sendingCount)} will be sent`
			: null,
		skippedCount > 0
			? `${pluralize("customer", skippedCount)} skipped due to insufficient total vouchers`
			: null,
		reminderCount > 0
			? `${pluralize("customer", reminderCount)} will be sent again as reminder`
			: null,
	].filter((part): part is string => part !== null);
}
