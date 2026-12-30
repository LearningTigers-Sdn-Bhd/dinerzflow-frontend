import { expect, it } from "vitest";
import type { PosKitchenLine } from "@/server/api/pos/schema";
import { pickupOrders } from "./pickup-orders";

const line = (
	daily_number: number,
	status: PosKitchenLine["status"],
	table_number: string | null = null,
) =>
	({
		status,
		order: { id: `${daily_number}`, daily_number, table_number },
	}) as PosKitchenLine;

it("calls an order ready once all of it is, and leaves tables and voided dishes out", () => {
	expect(
		pickupOrders([
			line(12, "ready"),
			line(9, "ready"),
			line(9, "sent"),
			line(10, "ready"),
			line(10, "ready"),
			line(11, "ready", "A1"),
			line(12, "voided"),
			line(13, "voided"),
		]),
	).toEqual({ preparing: [9], ready: [10, 12] });
});
