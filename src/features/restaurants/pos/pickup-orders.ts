import type { PosKitchenLine } from "@/server/api/pos/schema";

/** Order numbers for the status screen. Table orders are left out, since staff bring those. */
export function pickupOrders(lines: PosKitchenLine[]) {
	// By order and not by number, because yesterday's orders can have the same numbers.
	const orders = new Map<string, { number: number; isReady: boolean }>();
	for (const { order, status } of lines) {
		if (order.table_number || status === "voided") continue;
		// An order is ready only when nothing of it is still cooking.
		orders.set(order.id, {
			number: order.daily_number,
			isReady: (orders.get(order.id)?.isReady ?? true) && status === "ready",
		});
	}
	const numbers = (ready: boolean) => {
		const matching = [...orders.values()]
			.filter(({ isReady }) => isReady === ready)
			.map(({ number }) => number);
		return [...new Set(matching)].sort((a, b) => a - b);
	};
	return { preparing: numbers(false), ready: numbers(true) };
}
