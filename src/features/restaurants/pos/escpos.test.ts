import { describe, expect, it } from "vitest";
import { encodeImage } from "./escpos";

describe("encodeImage", () => {
	it("packs dark pixels into bits, left to right", () => {
		const rgba = new Uint8ClampedArray(8 * 2 * 4).fill(255);
		rgba.fill(0, 0, 3); // first pixel, row 1
		rgba.fill(0, (8 + 7) * 4, (8 + 7) * 4 + 3); // last pixel, row 2

		expect([...encodeImage(rgba, 8, 2)]).toEqual([
			0x1b, 0x40, 0x1d, 0x76, 0x30, 0, 1, 0, 2, 0, 0x80, 0x01, 0x1b, 0x64, 4,
			0x1d, 0x56, 1,
		]);
	});

	it("sends a tall picture in bands and loses no rows", () => {
		const bytes = encodeImage(
			new Uint8ClampedArray(576 * 300 * 4).fill(255),
			576,
			300,
		);
		// 2 init + 3 band headers + 300 rows of 72 bytes + 6 feed and cut.
		expect(bytes.length).toBe(2 + 3 * 8 + 300 * 72 + 6);
	});
});
