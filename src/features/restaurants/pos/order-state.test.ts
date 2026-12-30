import { describe, expect, it } from "vitest";
import type { PosLineStatus, PosOrderLine } from "@/server/api/pos/schema";
import { orderState } from "./order-state";

const order = (...lines: [PosLineStatus, boolean?][]) => ({
	lines: lines.map(
		([status, from_guest = false]) => ({ status, from_guest }) as PosOrderLine,
	),
});

describe("order state", () => {
	it("shows what the table needs next", () => {
		expect(orderState(order())).toBe("empty");
		expect(orderState(order(["voided"]))).toBe("empty");
		expect(orderState(order(["served"], ["voided"]))).toBe("to_pay");
		expect(orderState(order(["sent"], ["served"]))).toBe("cooking");
		expect(orderState(order(["draft"], ["sent"]))).toBe("unsent");
		expect(orderState(order(["ready"], ["draft"], ["sent"]))).toBe("ready");
		expect(orderState(order(["ready"], ["draft", true]))).toBe("guest");
	});

	it("does not call a guest order new once it is in the kitchen", () => {
		expect(orderState(order(["sent", true]))).toBe("cooking");
	});
});
