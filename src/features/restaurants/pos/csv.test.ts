import { expect, it } from "vitest";
import { toCsv } from "./csv";

it("quotes cells and disarms formulas, but keeps negative numbers", () => {
	expect(toCsv([['Say "hi", ok', "=1+1", "-5.00"]])).toBe(
		'"Say ""hi"", ok","\'=1+1","-5.00"',
	);
});
