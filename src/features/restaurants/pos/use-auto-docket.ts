import { useEffect } from "react";
import { toast } from "sonner";
import { formatToLocal } from "@/lib/datetime";
import type { PosKitchenLine } from "@/server/api/pos/schema";
import { readSetting, writeSetting } from "./device";
import { docketRows } from "./print-rows";
import { printRows } from "./printer";

const PRINTED = "auto-docket-printed";

// A dish is printed when it comes in, and once more when it is cancelled. Ids are positive, so the minus keeps both apart.
const printKey = (line: PosKitchenLine) =>
	line.status === "voided" ? -line.id : line.id;

/** Prints each new ticket once at this kitchen screen, also after a reload or a lost connection. */
export function useAutoDocket(
	lines: PosKitchenLine[],
	isOn: boolean,
	timezone: string,
) {
	useEffect(() => {
		if (!isOn) return;
		const printed: number[] = JSON.parse(readSetting(PRINTED) ?? "[]");
		const fresh = lines.filter(
			(line) =>
				(line.status === "sent" ||
					// The cook never saw a slip for this one.
					(line.status === "voided" && printed.includes(line.id))) &&
				!printed.includes(printKey(line)),
		);
		if (fresh.length === 0) return;
		// Saved first, so the next update of the screen does not print the same ticket again.
		writeSetting(
			PRINTED,
			JSON.stringify([...printed, ...fresh.map(printKey)].slice(-500)),
		);

		const slips = new Map<string, PosKitchenLine[]>();
		for (const line of fresh) {
			const key = `${line.order.id}-${line.status}`;
			slips.set(key, [...(slips.get(key) ?? []), line]);
		}
		for (const ticket of slips.values()) {
			const { order, sent_at, status } = ticket[0];
			printRows(
				docketRows(
					order,
					ticket,
					formatToLocal(sent_at, timezone),
					status === "voided",
				),
			).catch((error: Error) =>
				toast.error(`Order #${order.number} not printed. ${error.message}`, {
					duration: Number.POSITIVE_INFINITY,
				}),
			);
		}
	}, [lines, isOn, timezone]);
}

/** Orders already on the screen when printing is turned on are not printed. */
export const markAsPrinted = (lines: PosKitchenLine[]) =>
	writeSetting(
		PRINTED,
		JSON.stringify(lines.flatMap((line) => [line.id, printKey(line)])),
	);
