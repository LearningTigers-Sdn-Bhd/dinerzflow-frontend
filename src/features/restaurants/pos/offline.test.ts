import { beforeEach, expect, test, vi } from "vitest";
import {
	addToBasket,
	bill,
	forgetShops,
	menuAt,
	type OfflineLine,
	type OfflineSale,
	type OfflineShop,
	oneMore,
	parsePending,
	pendingText,
	readShop,
	removePending,
	savePending,
	saveShop,
} from "./offline";

const line = (unit_price: string, quantity = 1): OfflineLine => ({
	item_id: 1,
	name: "Dish",
	quantity,
	unit_price,
	modifiers: [],
	note: "",
});
const shop = { serviceChargeRate: "10.0", taxRate: "6.0" };

// Node has a localStorage of its own that is off, and it hides the one of jsdom.
beforeEach(() => {
	const saved: Record<string, string> = {};
	const define = (name: string, value: unknown) =>
		Object.defineProperty(saved, name, { value, enumerable: false });
	define("getItem", (key: string) => saved[key] ?? null);
	define("setItem", (key: string, value: string) => {
		saved[key] = value;
	});
	define("removeItem", (key: string) => delete saved[key]);
	vi.stubGlobal("localStorage", saved);
});

test("charges the same as the server", () => {
	expect(bill([line("10.00", 2)], "dine_in", shop)).toMatchObject({
		subtotal: 2000,
		serviceCharge: 200,
		tax: 120,
		total: 2320,
	});
	expect(bill([line("10.00")], "takeaway", shop)).toMatchObject({
		serviceCharge: 0,
		total: 1060,
	});
	// 6% of RM 0.75 is 4.5 sen, which rounds up.
	expect(bill([line("0.75")], "takeaway", shop).tax).toBe(5);
});

test("keeps each waiting sale until it is removed, oldest first", () => {
	const sale = (id: string, sold_at: string) =>
		({ id, sold_at }) as OfflineSale;
	savePending("shop", { sale: sale("b", "2027-01-02") });
	savePending("shop", { sale: sale("a", "2027-01-01") });
	savePending("other", { sale: sale("c", "2027-01-01") });
	savePending("shop", { sale: sale("b", "2027-01-02"), error: "No shift" });

	const waiting = parsePending(pendingText("shop"));
	expect(waiting.map(({ sale, error }) => [sale.id, error])).toEqual([
		["a", undefined],
		["b", "No shift"],
	]);
	removePending("shop", "a");
	expect(parsePending(pendingText("shop"))).toHaveLength(1);
	expect(parsePending(pendingText("other"))).toHaveLength(1);
});

const fullShop = (promotion: object) =>
	({
		timezone: "Asia/Kuala_Lumpur",
		promotions: [
			{
				enabled: true,
				percent_off: "25.0",
				pos_category_id: 1,
				days: [5],
				starts_at: "22:00",
				ends_at: "02:00",
				valid_from: null,
				valid_until: null,
				...promotion,
			},
		],
		categories: [
			{ id: 1, items: [{ price: "10.10", current_price: "1.00" }] },
			{ id: 2, items: [{ price: "8.00", current_price: "1.00" }] },
		],
	}) as unknown as OfflineShop;
const prices = (shop: OfflineShop, time: string) =>
	menuAt(shop, Date.parse(time)).map(({ items }) => items[0].current_price);

test("starts and ends a happy hour without the server, also past midnight", () => {
	// 1 January 2027 is a Friday.
	const shop = fullShop({});
	expect(prices(shop, "2027-01-01T21:59:00+08:00")).toEqual(["10.10", "8.00"]);
	expect(prices(shop, "2027-01-01T22:00:00+08:00")).toEqual(["7.58", "8.00"]);
	expect(prices(shop, "2027-01-02T01:59:00+08:00")).toEqual(["7.58", "8.00"]);
	expect(prices(shop, "2027-01-02T02:00:00+08:00")).toEqual(["10.10", "8.00"]);
	expect(prices(shop, "2027-01-02T22:00:00+08:00")).toEqual(["10.10", "8.00"]);
	expect(
		prices(
			fullShop({ valid_until: "2026-12-31" }),
			"2027-01-01T23:00:00+08:00",
		),
	).toEqual(["10.10", "8.00"]);
});

test("forgets the menu at sign-out, but not the sales it still has to send", () => {
	saveShop("shop", fullShop({}));
	savePending("shop", { sale: { id: "a", sold_at: "1" } as OfflineSale });
	forgetShops();
	expect(readShop("shop")).toBeNull();
	expect(parsePending(pendingText("shop"))).toHaveLength(1);
});

test("keeps a dish from before and after a happy hour on two lines", () => {
	const lines = [line("5.00"), line("10.00"), line("5.00")].reduce(
		addToBasket,
		[] as OfflineLine[],
	);
	expect(lines.map((l) => [l.unit_price, l.quantity])).toEqual([
		["5.00", 2],
		["10.00", 1],
	]);
});

test("charges one more of a basket line at the price of now", () => {
	const shop = {
		...fullShop({ pos_category_id: null }),
		categories: [
			{
				id: 1,
				items: [{ id: 1, name: "Dish", price: "10.00", modifier_groups: [] }],
			},
		],
	} as unknown as OfflineShop;
	const during = Date.parse("2027-01-01T23:00:00+08:00");
	const after = Date.parse("2027-01-02T02:00:00+08:00");
	const cheap = oneMore(line("1.00"), shop, during);
	const lines = addToBasket([cheap], oneMore(cheap, shop, after));
	expect(lines.map((l) => [l.unit_price, l.quantity])).toEqual([
		["7.50", 1],
		["10.00", 1],
	]);
	expect(addToBasket([cheap], oneMore(cheap, shop, during))).toHaveLength(1);
});
