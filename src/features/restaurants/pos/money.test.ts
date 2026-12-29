import { describe, expect, it } from "vitest";
import { equalShare, formatMoney, fromSen, roundCash, toSen } from "./money";

describe("pos money", () => {
	it("converts without float drift", () => {
		expect(toSen("19.99")).toBe(1999);
		expect(toSen("1.15")).toBe(115);
		expect(fromSen(1005)).toBe("10.05");
	});

	it("rounds cash to the nearest 5 sen", () => {
		expect([992, 993, 997, 998, 995].map(roundCash)).toEqual([
			990, 995, 995, 1000, 995,
		]);
	});

	it("never leaves a bill short when it is shared", () => {
		expect(equalShare(1000, 3) * 3).toBeGreaterThanOrEqual(1000);
	});

	it("formats negatives", () => {
		expect(formatMoney("-5")).toBe("-RM 5.00");
	});
});
