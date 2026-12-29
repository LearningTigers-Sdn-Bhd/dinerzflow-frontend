import { PAYMENT_METHODS, type PosOrder } from "@/server/api/pos/schema";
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

const place = (order: PosOrder) => {
	if (order.table) return `Table ${order.table.table_number}`;
	return order.order_type === "takeaway" ? "Takeaway" : "Walk-in";
};

export function receiptRows({
	order,
	restaurantName,
	time,
	qrCode,
}: {
	order: PosOrder;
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
		text(`${place(order)} · ${time}`, undefined, { center: true }),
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
	order: PosOrder,
	lineIds: number[],
	time: string,
): PrintRow[] {
	return [
		text(place(order), undefined, { large: true, center: true }),
		text(`Order #${order.number} · ${time}`, undefined, { center: true }),
		rule,
		...order.lines
			.filter((line) => lineIds.includes(line.id))
			.flatMap((line) => [
				text(`${line.quantity} x ${line.name}`, undefined, { large: true }),
				...line.modifiers.map((m) => text(`  + ${m.option}`)),
				...(line.note
					? [text(`  ! ${line.note}`, undefined, { bold: true })]
					: []),
			]),
	];
}
