import type { PosOrder } from "@/server/api/pos/schema";

export type OrderState =
	| "guest"
	| "ready"
	| "unsent"
	| "cooking"
	| "to_pay"
	| "empty";

/** What an open order needs next. The most urgent thing wins. */
export function orderState(order: Pick<PosOrder, "lines">): OrderState {
	const has = (status: string) =>
		order.lines.some((line) => line.status === status);

	if (order.lines.some((line) => line.from_guest && line.status === "draft")) {
		return "guest";
	}
	if (has("ready")) return "ready";
	if (has("draft")) return "unsent";
	if (has("sent")) return "cooking";
	return has("served") ? "to_pay" : "empty";
}
