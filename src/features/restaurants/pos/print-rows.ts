import {
	PAYMENT_METHODS,
	type PosKitchenLine,
	type PosOrder,
	type PosOrderLine,
	type PosShift,
} from "@/server/api/pos/schema";
import { formatMoney, fromSen, toSen } from "./money";

/** One line of a receipt or kitchen docket, the same for the screen, the browser and the receipt printer. */
export type PrintRow =
	| {
			kind: "text";
			left: string;
			right?: string;
			bold?: boolean;
			large?: boolean;
			center?: boolean;
	  }
	| { kind: "rule" }
	| { kind: "image"; src: string; alt: string };

const rule: PrintRow = { kind: "rule" };
const text = (
	left: string,
	right?: string,
	style: { bold?: boolean; large?: boolean; center?: boolean } = {},
): PrintRow => ({ kind: "text", left, right, ...style });

/** Sales made without internet have a receipt code instead of numbers. */
type Numbers = Record<"number" | "daily_number", number | string>;
export type PrintableOrder = Omit<PosOrder, keyof Numbers> & Numbers;

type Ticket = Omit<PosKitchenLine["order"], keyof Numbers> & Numbers;
type TicketLine = Pick<
	PosOrderLine,
	"name" | "quantity" | "modifiers" | "note"
>;

/** An order as the kitchen sees it. */
export const toTicket = (order: PrintableOrder): Ticket => ({
	...order,
	table_number: order.table?.table_number ?? null,
});

const place = (order: Ticket) => {
	if (order.table_number) return `Table ${order.table_number}`;
	return order.order_type === "takeaway" ? "Takeaway" : "Walk-in";
};

// Customers without a table collect their food by this number.
const pickupRows = (order: Ticket): PrintRow[] =>
	order.table_number
		? []
		: [
				text(`No. ${order.daily_number}`, undefined, {
					large: true,
					center: true,
				}),
			];

export function receiptRows({
	order,
	restaurantName,
	time,
	qrCode,
}: {
	order: PrintableOrder;
	restaurantName: string;
	time: string;
	/** Leads to the digital receipt, where the diner can ask for an e-invoice. */
	qrCode?: string;
}): PrintRow[] {
	const amounts: [string, string][] = [
		["Subtotal", order.subtotal],
		["Discount", `-${order.discount_amount}`],
		[
			`Service charge ${Number(order.service_charge_rate)}%`,
			order.service_charge_amount,
		],
		[`Service tax ${Number(order.tax_rate)}%`, order.tax_amount],
	];

	return [
		text(restaurantName, undefined, { bold: true, center: true }),
		text(
			`${order.status === "paid" ? "Receipt" : "Bill (not paid)"} #${order.number}`,
			undefined,
			{ center: true },
		),
		text(`${place(toTicket(order))} · ${time}`, undefined, { center: true }),
		...pickupRows(toTicket(order)),
		rule,
		...order.lines
			.filter((line) => line.status !== "voided")
			.map((line) => {
				const options = line.modifiers.map((m) => m.option).join(", ");
				return text(
					`${line.quantity} x ${line.name}${options && ` (${options})`}`,
					formatMoney(line.total),
				);
			}),
		rule,
		...amounts
			.filter(([label, value]) => label === "Subtotal" || toSen(value) !== 0)
			.map(([label, value]) => text(label, formatMoney(value))),
		text("Total", formatMoney(order.total), { bold: true }),
		...(order.payments.length > 0 ? [rule] : []),
		...order.payments.flatMap((payment) => {
			const sign = payment.refund_of_id ? "-" : "";
			const moved =
				toSen(payment.amount) + toSen(payment.rounding) + toSen(payment.tip);
			const parts: [string, string | null][] = [
				["Rounding", payment.rounding],
				["Tip", payment.tip],
				["Change", payment.change],
			];
			return [
				text(
					`${payment.refund_of_id ? "Refund " : ""}${PAYMENT_METHODS[payment.payment_method]}`,
					sign + formatMoney(fromSen(moved)),
				),
				...parts
					.filter(([, value]) => toSen(value) !== 0)
					.map(([label, value]) => text(`  ${label}`, formatMoney(value))),
			];
		}),
		rule,
		...(order.points_earned > 0
			? [
					text(`Points earned: ${order.points_earned}`, undefined, {
						center: true,
					}),
				]
			: []),
		...(qrCode
			? [
					text("Scan for your digital receipt", undefined, { center: true }),
					{ kind: "image" as const, src: qrCode, alt: "Digital receipt" },
				]
			: []),
		text("Thank you", undefined, { center: true }),
	];
}

/** What the kitchen must cook now: only the given lines, in large type. */
export function docketRows(
	order: Ticket,
	lines: TicketLine[],
	time: string,
	isCancelled = false,
): PrintRow[] {
	return [
		...(isCancelled
			? [
					text("CANCELLED", undefined, {
						large: true,
						bold: true,
						center: true,
					}),
				]
			: []),
		text(place(order), undefined, { large: true, center: true }),
		...pickupRows(order),
		text(`Order #${order.number} · ${time}`, undefined, { center: true }),
		rule,
		...lines.flatMap((line) => [
			text(`${line.quantity} x ${line.name}`, undefined, { large: true }),
			...line.modifiers.map((m) => text(`  + ${m.option}`)),
			...(line.note
				? [text(`  ! ${line.note}`, undefined, { bold: true })]
				: []),
		]),
	];
}

/** The slip that goes with the cash of a closed shift. */
export function shiftRows({
	shift,
	restaurantName,
	formatTime,
}: {
	shift: PosShift;
	restaurantName: string;
	formatTime: (time: string) => string;
}): PrintRow[] {
	return [
		text(restaurantName, undefined, { bold: true, center: true }),
		text(`Shift report · ${shift.register.name}`, undefined, { center: true }),
		rule,
		text("Opened", formatTime(shift.created_at)),
		text("By", shift.opened_by),
		...(shift.closed_at
			? [
					text("Closed", formatTime(shift.closed_at)),
					text("By", shift.closed_by ?? ""),
				]
			: [text("Still open")]),
		rule,
		...shift.payments.flatMap((row) => [
			text(PAYMENT_METHODS[row.payment_method], formatMoney(row.received)),
			...(toSen(row.refunded) > 0
				? [text("  Refunded", `-${formatMoney(row.refunded)}`)]
				: []),
		]),
		...(shift.payments.length > 0 ? [rule] : []),
		text("Opening cash", formatMoney(shift.opening_cash)),
		...shift.movements.map((movement) =>
			text(
				`${movement.kind === "paid_in" ? "Cash in" : "Cash out"}: ${movement.reason}`,
				`${movement.kind === "paid_in" ? "" : "-"}${formatMoney(movement.amount)}`,
			),
		),
		...(shift.expected_cash === undefined
			? []
			: [text("Expected cash", formatMoney(shift.expected_cash))]),
		...(shift.counted_cash === null
			? []
			: [
					text("Counted cash", formatMoney(shift.counted_cash), { bold: true }),
				]),
		...(shift.variance === undefined || shift.variance === null
			? []
			: [text("Difference", formatMoney(shift.variance), { bold: true })]),
		...(shift.closing_note ? [text(`Note: ${shift.closing_note}`)] : []),
		rule,
		text("Signature:"),
		text(" "),
		text(" "),
	];
}
