import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { formatToLocal } from "@/lib/datetime";
import { generateQRCode } from "@/lib/qr-code-utils";
import { cn } from "@/lib/utils";
import type { PosOrder } from "@/server/api/pos/schema";
import { readSetting } from "./device";
import {
	docketRows,
	type PrintableOrder,
	type PrintRow,
	receiptRows,
	toTicket,
} from "./print-rows";
import { hasPrinter, printRows } from "./printer";

const RECEIPT_CSS =
	"@page{margin:4mm}body{font:12px monospace;margin:0}div{display:flex;justify-content:space-between;gap:8px;padding:2px 0}div.center{justify-content:center;text-align:center}div.bold{font-weight:bold}span+span{white-space:nowrap}hr{border:0;border-top:1px dashed}img{display:block;margin:4px auto;width:120px}";

/** Prints a piece of HTML through a throwaway iframe, without the page around it. */
export function printHtml(html: string, css: string) {
	const frame = document.createElement("iframe");
	frame.style.display = "none";
	frame.srcdoc = `<style>${css}</style>${html}`;
	frame.onload = () => {
		const target = frame.contentWindow;
		if (!target) return;
		target.onafterprint = () => frame.remove();
		target.print();
	};
	document.body.append(frame);
}

function rowsToHtml(rows: PrintRow[]): string {
	const body = document.createElement("body");
	for (const row of rows) {
		if (row.kind === "rule") {
			body.append(document.createElement("hr"));
		} else if (row.kind === "image") {
			const image = document.createElement("img");
			image.src = row.src;
			image.alt = row.alt;
			body.append(image);
		} else {
			const line = document.createElement("div");
			line.className = cn(row.center && "center", row.bold && "bold");
			for (const part of [row.left, row.right]) {
				if (!part) continue;
				const span = document.createElement("span");
				// textContent, so a dish name can never become HTML.
				span.textContent = part;
				line.append(span);
			}
			body.append(line);
		}
	}
	return body.innerHTML;
}

/** Uses the receipt printer of this device, or else the print dialog of the browser. */
async function printReceipt(rows: PrintRow[]) {
	try {
		if (await hasPrinter()) await printRows(rows);
		else printHtml(rowsToHtml(rows), RECEIPT_CSS);
	} catch (error) {
		toast.error(`Could not print. ${(error as Error).message}`);
	}
}

/** Prints the dishes that went to the kitchen just now, when this device is set up for it. */
export async function printDocket(
	before: Pick<PosOrder, "lines">,
	after: PrintableOrder,
	timezone: string,
) {
	if (readSetting("dockets") !== "on") return;
	const alreadySent = before.lines
		.filter((line) => line.status !== "draft")
		.map((line) => line.id);
	const sent = after.lines.filter(
		(line) => line.status === "sent" && !alreadySent.includes(line.id),
	);
	if (sent.length === 0) return;
	try {
		const time = formatToLocal(new Date().toISOString(), timezone);
		await printRows(docketRows(toTicket(after), sent, time));
	} catch (error) {
		toast.error(`Kitchen docket not printed. ${(error as Error).message}`);
	}
}

/** Tells the kitchen printer of this till to stop dishes that were voided just now. */
export async function printCancelled(
	before: PosOrder,
	lineIds: number[],
	timezone: string,
) {
	if (readSetting("dockets") !== "on") return;
	const lines = before.lines.filter(
		(line) =>
			lineIds.includes(line.id) &&
			(line.status === "sent" || line.status === "ready"),
	);
	if (lines.length === 0) return;
	try {
		const time = formatToLocal(new Date().toISOString(), timezone);
		await printRows(docketRows(toTicket(before), lines, time, true));
	} catch (error) {
		toast.error(
			`The kitchen was not told on paper. ${(error as Error).message}`,
		);
	}
}

export function ReceiptView({ rows }: { rows: PrintRow[] }) {
	return (
		<div className="rounded-lg border bg-white p-4 font-mono text-black text-xs">
			{rows.map((row, index) => {
				const key = index;
				if (row.kind === "rule") {
					return <hr key={key} className="my-2 border-dashed" />;
				}
				if (row.kind === "image") {
					return (
						<img
							key={key}
							src={row.src}
							alt={row.alt}
							className="mx-auto my-1 size-30"
						/>
					);
				}
				return (
					<div
						key={key}
						className={cn(
							"flex justify-between gap-2 whitespace-pre-wrap py-0.5",
							row.center && "justify-center text-center",
							row.bold && "font-bold",
						)}
					>
						<span>{row.left}</span>
						{row.right && (
							<span className="whitespace-nowrap">{row.right}</span>
						)}
					</div>
				);
			})}
		</div>
	);
}

export type ReceiptPayload = {
	order: PrintableOrder;
	restaurantName: string;
	timezone: string;
};

export function ReceiptModal({
	payload: { order, restaurantName, timezone },
	close,
}: ModalContentProps<ReceiptPayload>) {
	const isPaid = order.status === "paid";
	const { data: qrCode, isLoading } = useQuery({
		queryKey: ["pos-receipt-qr", order.id],
		queryFn: () =>
			generateQRCode(`${window.location.origin}/r/${order.id}`, 480),
		enabled: isPaid && order.id !== "",
		staleTime: Number.POSITIVE_INFINITY,
	});
	const rows = receiptRows({
		order,
		restaurantName,
		time: formatToLocal(order.closed_at ?? order.created_at, timezone),
		qrCode,
	});

	return <PrintModal payload={{ rows, isLoading }} close={close} />;
}

export function PrintModal({
	payload: { rows, isLoading },
	close,
}: ModalContentProps<{ rows: PrintRow[]; isLoading?: boolean }>) {
	return (
		<>
			<div className="max-h-[60vh] overflow-y-auto">
				<ReceiptView rows={rows} />
			</div>
			<DialogFooter>
				<Button variant="outline" onClick={close}>
					Close
				</Button>
				<Button disabled={isLoading} onClick={() => printReceipt(rows)}>
					Print
				</Button>
			</DialogFooter>
		</>
	);
}
