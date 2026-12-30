import { Minus, Plus } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useModal } from "@/hooks/use-modal";
import {
	MANUAL_PAYMENT_METHODS,
	type PosOrder,
	type PosPaymentMethod,
} from "@/server/api/pos/schema";
import { DishGrid } from "./menu-grid";
import { ModalForm } from "./modals/form-modal";
import { formatMoney, fromSen, roundCash, toSen } from "./money";
import {
	addToBasket,
	bill,
	lineKey,
	menuAt,
	nextReceipt,
	type OfflineLine,
	type OfflineSale,
	type OfflineShop,
	oneMore,
	readShop,
	savePending,
	toLine,
	toOrder,
} from "./offline";
import { hasPrinter, openDrawer } from "./printer";
import { printDocket, ReceiptModal } from "./receipt";
import { useNow } from "./use-now";
import { useOffline, useShop } from "./use-offline";

type Payment = Pick<OfflineSale, "payment_method" | "tendered">;

function OfflinePayment({
	payload: { total, cashRounding, onPay },
	close,
}: ModalContentProps<{
	total: number;
	cashRounding: boolean;
	onPay: (payment: Payment) => void;
}>) {
	const [method, setMethod] = useState<PosPaymentMethod>("cash");
	const [tendered, setTendered] = useState("");
	const due = method === "cash" && cashRounding ? roundCash(total) : total;
	const change = toSen(tendered) - due;

	return (
		<ModalForm
			close={close}
			submitLabel={`Take ${formatMoney(fromSen(due))}`}
			onSubmit={async () => {
				close();
				onPay({
					payment_method: method,
					tendered: method === "cash" ? tendered : "",
				});
			}}
		>
			<p className="text-center font-bold text-3xl tabular-nums">
				{formatMoney(fromSen(due))}
			</p>
			<fieldset className="grid grid-cols-2 gap-2">
				<legend className="sr-only">Payment method</legend>
				{Object.entries(MANUAL_PAYMENT_METHODS).map(([value, label]) => (
					<Button
						key={value}
						variant={method === value ? "default" : "outline"}
						aria-pressed={method === value}
						className="h-11"
						onClick={() => setMethod(value as PosPaymentMethod)}
					>
						{label}
					</Button>
				))}
			</fieldset>
			{method === "cash" ? (
				<div className="grid gap-1.5">
					<Label htmlFor="pos-offline-tendered">
						Cash received (leave empty if exact)
					</Label>
					<Input
						id="pos-offline-tendered"
						type="number"
						min={fromSen(due)}
						step="0.01"
						value={tendered}
						onChange={(event) => setTendered(event.target.value)}
					/>
					{tendered && change >= 0 && (
						<p aria-live="polite" className="font-semibold">
							Change {formatMoney(fromSen(change))}
						</p>
					)}
				</div>
			) : (
				<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
					Take this only after your own terminal or phone shows that the money
					arrived.
				</p>
			)}
		</ModalForm>
	);
}

/** Counter sales while the server cannot be reached. Open tables stay on the server and wait. */
export function OfflinePage({ publicId }: { publicId: string }) {
	const shop = useShop(publicId);
	const { isOffline, isChecking, pending } = useOffline(publicId);

	return (
		<div className="flex h-dvh flex-col bg-muted/40">
			<header className="flex shrink-0 flex-wrap items-center gap-3 border-b bg-background px-4 py-3">
				<div className="mr-auto">
					<h1 className="font-bold">{shop?.name ?? "Till"} · Offline sales</h1>
					<p className="text-muted-foreground text-sm" aria-live="polite">
						{isChecking
							? "Checking the connection."
							: isOffline
								? "No connection. Sales are kept on this device."
								: "Connected."}{" "}
						{pending.length > 0 && `${pending.length} waiting to be recorded.`}{" "}
						{!isOffline && pending.find(({ error }) => error)?.error}
					</p>
				</div>
				{!isOffline && !isChecking && (
					<a
						href={`/pos/${publicId}`}
						className={buttonVariants({ className: "h-11" })}
					>
						Back to the till
					</a>
				)}
			</header>
			{shop ? (
				<OfflineTill publicId={publicId} shop={shop} />
			) : (
				<p className="m-auto p-6 text-center text-muted-foreground">
					This device cannot sell yet. Sign in and open the till once with
					internet, then it can sell without.
				</p>
			)}
		</div>
	);
}

function OfflineTill({
	publicId,
	shop,
}: {
	publicId: string;
	shop: OfflineShop;
}) {
	const { open } = useModal();
	const now = useNow();
	const [orderType, setOrderType] =
		useState<PosOrder["order_type"]>("takeaway");
	const [table, setTable] = useState("");
	const [lines, setLines] = useState<OfflineLine[]>([]);
	const totals = bill(lines, orderType, shop);

	const oneLess = (index: number) =>
		setLines(
			lines
				.map((line, i) =>
					i === index ? { ...line, quantity: line.quantity - 1 } : line,
				)
				.filter((line) => line.quantity > 0),
		);

	const add: ComponentProps<typeof DishGrid>["onAdd"] = async (
		item,
		modifiers,
		note,
	) => {
		// The menu on screen can be half a minute old, and the price may have changed since.
		const now =
			menuAt(shop, Date.now())
				.flatMap((category) => category.items)
				.find(({ id }) => id === item.id) ?? item;
		setLines((current) => addToBasket(current, toLine(now, modifiers, note)));
	};

	const finish = async (payment: Payment) => {
		// The payment screen can still be open after somebody signed out in another tab.
		if (!readShop(publicId)) {
			toast.error("Signed out. This sale is not saved. Sign in to sell.");
			return;
		}
		const tableNumber = orderType === "dine_in" ? table.trim() : "";
		const sale: OfflineSale = {
			...payment,
			id: crypto.randomUUID(),
			receipt: "",
			sold_at: new Date().toISOString(),
			order_type: orderType,
			note: tableNumber && `Table ${tableNumber}`,
			register_id: shop.registerId,
			shift_id: shop.shiftId,
			service_charge_rate: totals.serviceChargeRate,
			tax_rate: shop.taxRate,
			total: fromSen(totals.total),
			rounding: fromSen(
				payment.payment_method === "cash" && shop.cashRounding
					? roundCash(totals.total) - totals.total
					: 0,
			),
			sold_by: shop.cashier,
			lines,
		};
		try {
			sale.receipt = nextReceipt(shop.registerId);
			savePending(publicId, { sale });
		} catch {
			toast.error(
				"The sale is not saved, because this device has no space left. Write it down.",
				{ duration: Number.POSITIVE_INFINITY },
			);
			return;
		}

		setLines([]);
		setTable("");
		const order = toOrder(sale, shop, tableNumber);
		open({
			title: "Receipt",
			Content: ReceiptModal,
			payload: { order, restaurantName: shop.name, timezone: shop.timezone },
		});
		printDocket({ lines: [] }, order, shop.timezone);
		if (payment.payment_method !== "cash") return;
		try {
			if (await hasPrinter()) await openDrawer();
		} catch (error) {
			toast.error(`The drawer did not open. ${(error as Error).message}`);
		}
	};

	return (
		<main className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-3 md:grid-cols-[1fr_20rem] md:grid-rows-1 lg:grid-cols-[1fr_24rem] lg:p-4">
			<DishGrid categories={menuAt(shop, now)} onAdd={add} />
			<section
				aria-label="Sale"
				className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:min-h-0"
			>
				<div className="grid grid-cols-2 gap-2">
					{(["takeaway", "dine_in"] as const).map((type) => (
						<Button
							key={type}
							className="h-11"
							variant={orderType === type ? "default" : "outline"}
							aria-pressed={orderType === type}
							onClick={() => setOrderType(type)}
						>
							{type === "takeaway" ? "Takeaway" : "Eat here"}
						</Button>
					))}
				</div>
				{orderType === "dine_in" && (
					<Input
						aria-label="Table number (optional)"
						placeholder="Table number (optional)"
						maxLength={20}
						className="h-11"
						value={table}
						onChange={(event) => setTable(event.target.value)}
					/>
				)}
				<ul className="min-h-24 flex-1 divide-y overflow-y-auto">
					{lines.map((line, index) => (
						<li
							key={lineKey(line)}
							className="flex items-center gap-2 py-2 text-sm"
						>
							<span className="mr-auto">
								{line.name}
								<span className="block text-muted-foreground text-xs">
									{[...line.modifiers.map((m) => m.option), line.note]
										.filter(Boolean)
										.join(" · ")}
								</span>
								<span className="tabular-nums">
									{formatMoney(fromSen(toSen(line.unit_price) * line.quantity))}
								</span>
							</span>
							<Button
								size="icon-lg"
								variant="outline"
								aria-label={`One less ${line.name}`}
								onClick={() => oneLess(index)}
							>
								<Minus />
							</Button>
							<span className="w-6 text-center tabular-nums">
								{line.quantity}
							</span>
							<Button
								size="icon-lg"
								variant="outline"
								aria-label={`One more ${line.name}`}
								onClick={() =>
									setLines((current) =>
										addToBasket(current, {
											...oneMore(line, shop, Date.now()),
											quantity: 1,
										}),
									)
								}
							>
								<Plus />
							</Button>
						</li>
					))}
				</ul>
				<dl className="grid gap-1 border-t pt-3 text-sm">
					{(
						[
							["Subtotal", totals.subtotal],
							["Service charge", totals.serviceCharge],
							["Tax", totals.tax],
						] as const
					).map(([label, sen]) => (
						<div key={label} className="flex justify-between">
							<dt className="text-muted-foreground">{label}</dt>
							<dd className="tabular-nums">{formatMoney(fromSen(sen))}</dd>
						</div>
					))}
					<div className="flex justify-between font-bold text-xl">
						<dt>To pay</dt>
						<dd className="tabular-nums">
							{formatMoney(fromSen(totals.total))}
						</dd>
					</div>
				</dl>
				<Button
					className="h-14 text-base"
					disabled={lines.length === 0}
					onClick={() =>
						open({
							title: "Take payment",
							Content: OfflinePayment,
							payload: {
								total: totals.total,
								cashRounding: shop.cashRounding,
								onPay: finish,
							},
						})
					}
				>
					Pay
				</Button>
			</section>
		</main>
	);
}
