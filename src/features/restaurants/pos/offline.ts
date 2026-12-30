import { DateTime } from "luxon";
import type {
	PosCategory,
	PosItem,
	PosModifier,
	PosOrder,
	PosPaymentMethod,
	PosPromotion,
} from "@/server/api/pos/schema";
import {
	readSetting,
	removeSetting,
	settingKeys,
	writeSetting,
} from "./device";
import { fromSen, roundCash, toSen } from "./money";
import type { PrintableOrder } from "./print-rows";

/** What this device needs to sell while the server cannot be reached. */
export type OfflineShop = {
	name: string;
	timezone: string;
	serviceChargeRate: string;
	taxRate: string;
	cashRounding: boolean;
	registerId: number | null;
	/** The shift that was open then. The clock of this device can be wrong. */
	shiftId?: number | null;
	/** Who was signed in last. Whoever sends the sales later may be somebody else. */
	cashier?: string;
	promotions?: PosPromotion[];
	categories: PosCategory[];
};

export type OfflineLine = {
	item_id: number;
	name: string;
	quantity: number;
	/** With the chosen options, the same as on the server. */
	unit_price: string;
	modifiers: (PosModifier & { price: string })[];
	note: string;
};

export type OfflineSale = {
	id: string;
	receipt: string;
	sold_at: string;
	order_type: PosOrder["order_type"];
	note: string;
	register_id: number | null;
	shift_id?: number | null;
	service_charge_rate: string;
	tax_rate: string;
	total: string;
	payment_method: PosPaymentMethod;
	tendered: string;
	/** What the till added to or took off the cash. */
	rounding?: string;
	sold_by?: string;
	lines: OfflineLine[];
};

/** error is why the server refused the sale the last time. */
export type PendingSale = { sale: OfflineSale; error?: string };

export const shopKey = (publicId: string) => `offline-shop:${publicId}`;
const salesPrefix = (publicId: string) => `offline-sale:${publicId}:`;
const COUNTER = "offline-receipts";

export const saveShop = (publicId: string, shop: OfflineShop) =>
	writeSetting(shopKey(publicId), JSON.stringify(shop));

export function readShop(publicId: string): OfflineShop | null {
	const saved = readSetting(shopKey(publicId));
	return saved ? JSON.parse(saved) : null;
}

/** The dish once more in the basket. After a happy hour ends it has another price, so it gets a line of its own. */
export const lineKey = (line: OfflineLine) =>
	JSON.stringify([line.item_id, line.modifiers, line.note, line.unit_price]);

export function addToBasket(lines: OfflineLine[], added: OfflineLine) {
	const same = lines.findIndex((line) => lineKey(line) === lineKey(added));
	return same < 0
		? [...lines, added]
		: lines.map((line, index) =>
				index === same ? { ...line, quantity: line.quantity + 1 } : line,
			);
}

/** After signing out, a device must not sell. The sales it still has to send stay. */
export function forgetShops() {
	for (const key of settingKeys("offline-shop:")) removeSetting(key);
}

/** The day the window started on, or null outside it. The same as PosHours#window_day on the server. */
function windowDay(
	{ starts_at, ends_at }: Pick<PosPromotion, "starts_at" | "ends_at">,
	now: DateTime,
) {
	if (!starts_at || !ends_at) return now;
	const clock = now.toFormat("HH:mm");
	if (starts_at < ends_at)
		return clock >= starts_at && clock < ends_at ? now : null;
	if (clock >= starts_at) return now;
	return clock < ends_at ? now.minus({ days: 1 }) : null;
}

/** The menu with the prices of this moment, because happy hours also start and end without internet. */
export function menuAt(shop: OfflineShop, time: number): PosCategory[] {
	const now = DateTime.fromMillis(time, { zone: shop.timezone });
	const active = (shop.promotions ?? []).filter((promotion) => {
		const day = windowDay(promotion, now);
		const date = day?.toISODate();
		return (
			promotion.enabled &&
			day &&
			date &&
			promotion.days.includes(day.weekday % 7) &&
			(!promotion.valid_from || date >= promotion.valid_from) &&
			(!promotion.valid_until || date <= promotion.valid_until)
		);
	});
	return shop.categories.map((category) => {
		const percentOff = Math.max(
			0,
			...active
				.filter(
					({ pos_category_id }) =>
						pos_category_id === null || pos_category_id === category.id,
				)
				.map(({ percent_off }) => Number(percent_off)),
		);
		return {
			...category,
			items: category.items.map((item) => ({
				...item,
				current_price: fromSen(
					percent(toSen(item.price), String(100 - percentOff)),
				),
			})),
		};
	});
}

/** One entry per sale, so two tabs can never overwrite each other's sales. */
export const savePending = (publicId: string, pending: PendingSale) =>
	writeSetting(
		salesPrefix(publicId) + pending.sale.id,
		JSON.stringify(pending),
	);

export const removePending = (publicId: string, id: string) =>
	removeSetting(salesPrefix(publicId) + id);

/** All waiting sales as one string, because React compares it to see whether something changed. */
export const pendingText = (publicId: string) =>
	`[${settingKeys(salesPrefix(publicId))
		.map((key) => readSetting(key))
		.join(",")}]`;

export const parsePending = (text: string): PendingSale[] =>
	(JSON.parse(text) as PendingSale[]).sort((a, b) =>
		a.sale.sold_at.localeCompare(b.sale.sold_at),
	);

export function nextReceipt(registerId: number | null): string {
	const count = Number(readSetting(COUNTER) ?? 0) + 1;
	writeSetting(COUNTER, String(count));
	return `F${registerId ?? 0}-${count}`;
}

export function toLine(
	item: PosItem,
	chosen: PosModifier[],
	note: string,
): OfflineLine {
	const modifiers = chosen.map((modifier) => ({
		group: modifier.group,
		option: modifier.option,
		price: String(
			item.modifier_groups
				.find((group) => group.name === modifier.group)
				?.options.find((option) => option.name === modifier.option)?.price ?? 0,
		),
	}));
	return {
		item_id: item.id,
		name: item.name,
		quantity: 1,
		unit_price: fromSen(
			modifiers.reduce(
				(sum, modifier) => sum + toSen(modifier.price),
				toSen(item.current_price),
			),
		),
		modifiers,
		note,
	};
}

/** One more of a line in the basket, for the price of this moment. */
export function oneMore(line: OfflineLine, shop: OfflineShop, time: number) {
	const item = menuAt(shop, time)
		.flatMap((category) => category.items)
		.find(({ id }) => id === line.item_id);
	return item ? toLine(item, line.modifiers, line.note) : line;
}

// Whole numbers until the last step, so half a sen always rounds up as it does on the server.
const percent = (sen: number, rate: string) =>
	Math.round((sen * Math.round(Number(rate) * 100)) / 10_000);

/** The bill in sen, by the same rules as PosOrder#recalculate on the server. */
export function bill(
	lines: OfflineLine[],
	orderType: PosOrder["order_type"],
	shop: Pick<OfflineShop, "serviceChargeRate" | "taxRate">,
) {
	const serviceChargeRate =
		orderType === "takeaway" ? "0" : shop.serviceChargeRate;
	const subtotal = lines.reduce(
		(sum, line) => sum + toSen(line.unit_price) * line.quantity,
		0,
	);
	const serviceCharge = percent(subtotal, serviceChargeRate);
	const tax = percent(subtotal, shop.taxRate);
	return {
		serviceChargeRate,
		subtotal,
		serviceCharge,
		tax,
		total: subtotal + serviceCharge + tax,
	};
}

/** The sale in the shape of an order, for the receipt and the kitchen docket. */
export function toOrder(
	sale: OfflineSale,
	shop: OfflineShop,
	table: string,
): PrintableOrder {
	const { subtotal, serviceCharge, tax, total } = bill(
		sale.lines,
		sale.order_type,
		{
			serviceChargeRate: sale.service_charge_rate,
			taxRate: sale.tax_rate,
		},
	);
	const rounding =
		sale.payment_method === "cash" && shop.cashRounding
			? roundCash(total) - total
			: 0;
	return {
		// There is no digital receipt until the server has the sale.
		id: "",
		number: sale.receipt,
		daily_number: sale.receipt,
		points_earned: 0,
		order_type: sale.order_type,
		status: "paid",
		guests: 1,
		note: null,
		discount_type: null,
		discount_reason: null,
		voucher_code: null,
		service_charge_rate: sale.service_charge_rate,
		tax_rate: sale.tax_rate,
		subtotal: fromSen(subtotal),
		discount_amount: "0",
		service_charge_amount: fromSen(serviceCharge),
		tax_amount: fromSen(tax),
		total: fromSen(total),
		tip_amount: "0",
		paid_amount: fromSen(total),
		refunded_amount: "0",
		balance: "0",
		table: table ? { id: 0, table_number: table } : null,
		customer: null,
		lines: sale.lines.map((line, index) => ({
			...line,
			id: index,
			status: "sent",
			void_reason: null,
			total: fromSen(toSen(line.unit_price) * line.quantity),
			from_guest: false,
			promotion: null,
		})),
		payments:
			total === 0
				? []
				: [
						{
							id: 0,
							payment_method: sale.payment_method,
							amount: fromSen(total),
							rounding: fromSen(rounding),
							tip: "0",
							tendered: sale.tendered || null,
							change: sale.tendered
								? fromSen(toSen(sale.tendered) - total - rounding)
								: null,
							reference: null,
							reason: null,
							refund_of_id: null,
							created_at: sale.sold_at,
						},
					],
		einvoice: null,
		closed_at: sale.sold_at,
		created_at: sale.sold_at,
	};
}
