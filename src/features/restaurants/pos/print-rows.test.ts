import { describe, expect, it } from "vitest";
import type { PosOrder, PosShift } from "@/server/api/pos/schema";
import { docketRows, receiptRows, shiftRows, toTicket } from "./print-rows";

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
		const rows = flat(
			docketRows(
				toTicket(order),
				order.lines.filter((line) => [1].includes(line.id)),
				"12:00",
			),
		);
		expect(rows).toEqual([
			"Table A1",
			"Order #7 · 12:00",
			"--",
			"2 x Nasi Lemak",
			"  + Egg",
			"  ! No peanuts",
		]);
		expect(
			flat(docketRows(toTicket(order), order.lines, "12:00", true))[0],
		).toBe("CANCELLED");
	});

	it("prints a shift, and only shows what the drawer should hold when the server sent it", () => {
		const shift = {
			register: { id: 1, name: "Till 1" },
			opening_cash: "100.0",
			counted_cash: "145.0",
			closing_note: null,
			opened_by: "Aisyah",
			closed_by: "Ben",
			payments: [{ payment_method: "card", received: "30.0", refunded: "5.0" }],
			movements: [{ id: 1, kind: "paid_out", amount: "5.0", reason: "Ice" }],
			created_at: "a",
			closed_at: "b",
		} as unknown as PosShift;
		const print = (shown: PosShift) =>
			flat(
				shiftRows({
					shift: shown,
					restaurantName: "Kopitiam",
					formatTime: (time) => time,
				}),
			);
		expect(print(shift)).toEqual(
			expect.arrayContaining([
				"Card|RM 30.00",
				"  Refunded|-RM 5.00",
				"Cash out: Ice|-RM 5.00",
				"Counted cash|RM 145.00",
			]),
		);
		expect(print(shift).join()).not.toMatch(/Expected|Difference/);
		expect(
			print({ ...shift, expected_cash: "150.0", variance: "-5.0" }),
		).toEqual(
			expect.arrayContaining([
				"Expected cash|RM 150.00",
				"Difference|-RM 5.00",
			]),
		);
	});
});
