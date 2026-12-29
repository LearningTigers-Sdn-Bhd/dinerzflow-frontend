/** Whole sen, so sums never drift. */
export function toSen(value: string | number | null | undefined): number {
	return Math.round(Number(value ?? 0) * 100);
}

export function fromSen(sen: number): string {
	return (sen / 100).toFixed(2);
}

export function formatMoney(value: string | number | null | undefined): string {
	const amount = Number(value ?? 0);
	return `${amount < 0 ? "-" : ""}RM ${Math.abs(amount).toFixed(2)}`;
}

/** Same rule as the server: cash settles to the nearest 5 sen. */
export function roundCash(sen: number): number {
	return Math.round(sen / 5) * 5;
}

/** Splits a bill into equal shares. The first shares carry the leftover sen. */
export function equalShare(sen: number, people: number): number {
	return Math.ceil(sen / people);
}
