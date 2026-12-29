import { describe, expect, it } from "vitest";
import type { PosOrder } from "@/server/api/pos/schema";
import { docketRows, receiptRows } from "./print-rows";

const line = {
	id: 1,
	name: "Nasi Lemak",
	unit_price: "10.0",
	quantity: 2,
	modifiers: [{ group: "Extra", option: "Egg", price: "1.0" }],
	note: "No peanuts",
	status: "sent",
	void_reason: null,
	total: "22.0",
	from_guest: false,
};
const order = {
	number: 7,
	status: "paid",
	order_type: "dine_in",
	table: { id: 1, table_number: "A1" },
	lines: [
		line,
		{ ...line, id: 2, name: "Teh", status: "voided" },
		{ ...line, id: 3, name: "Kopi", modifiers: [], note: null },
	],
	subtotal: "44.0",
	discount_amount: "0.0",
	service_charge_rate: "0.0",
	service_charge_amount: "0.0",
	tax_rate: "6.0",
	tax_amount: "2.64",
	total: "46.64",
	payments: [
		{
			id: 1,
			payment_method: "cash",
			amount: "46.64",
			rounding: "0.01",
			tip: "2.0",
			change: "1.35",
			refund_of_id: null,
		},
	],
} as unknown as PosOrder;

const flat = (rows: ReturnType<typeof receiptRows>) =>
	rows.map((row) =>
		row.kind === "text"
			? [row.left, row.right].filter(Boolean).join("|")
			: "--",
	);

describe("print rows", () => {
	it("prints what was paid, and leaves out voided dishes and empty charges", () => {
		const rows = flat(
			receiptRows({ order, restaurantName: "Kopitiam", time: "12:00" }),
		);
		expect(rows).toContain("2 x Nasi Lemak (Egg)|RM 22.00");
		expect(rows).toContain("Cash|RM 48.65");
		expect(rows).toContain("  Tip|RM 2.00");
		expect(rows.join()).not.toMatch(/Teh|Service charge|Discount/);
	});

	it("sends the kitchen only the new dishes", () => {
		const rows = flat(docketRows(order, [1], "12:00"));
		expect(rows).toEqual([
			"Table A1",
			"Order #7 · 12:00",
			"--",
			"2 x Nasi Lemak",
			"  + Egg",
			"  ! No peanuts",
		]);
	});
});
