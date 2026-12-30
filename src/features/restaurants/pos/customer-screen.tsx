import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { generateQRCode } from "@/lib/qr-code-utils";
import type { PosOrder } from "@/server/api/pos/schema";
import { type CustomerOrder, listenAsCustomer } from "./customer-channel";
import { formatMoney, toSen } from "./money";
import { orderTitle } from "./order-ticket";
import { ScreenHeader } from "./screen-header";

const THANKS_MS = 20_000;

/** What the customer sees on a second screen at the counter. It has nothing to press but full screen. */
export function CustomerScreen({
	publicId,
	name,
}: {
	publicId: string;
	name: string;
}) {
	const [order, setOrder] = useState<CustomerOrder | null>(null);

	useEffect(
		() =>
			listenAsCustomer(publicId, (next) =>
				// The till leaves a bill once it is paid. The thanks and the change stay up for a while.
				setOrder((current) =>
					next === null && current?.status === "paid" ? current : next,
				),
			),
		[publicId],
	);

	useEffect(() => {
		if (order?.status !== "paid") return;
		const timer = setTimeout(() => setOrder(null), THANKS_MS);
		return () => clearTimeout(timer);
	}, [order]);

	return (
		<main className="flex h-dvh flex-col bg-background">
			<ScreenHeader name={name} />
			{order?.status === "paid" ? (
				<Thanks order={order} />
			) : order?.lines.some((line) => line.status !== "voided") ? (
				<Bill order={order} />
			) : (
				<div className="grid flex-1 place-content-center gap-3 p-6 text-center">
					<h1 className="font-bold text-5xl">Welcome to {name}</h1>
					<p className="text-2xl text-muted-foreground">
						Your order will show here.
					</p>
				</div>
			)}
		</main>
	);
}

function Bill({ order }: { order: CustomerOrder }) {
	const payUrl = order.pay?.url;
	const { data: qr } = useQuery({
		queryKey: ["pos-online-qr", payUrl],
		queryFn: () => generateQRCode(payUrl ?? "", 480),
		enabled: Boolean(payUrl),
		staleTime: Number.POSITIVE_INFINITY,
	});
	const lines = order.lines.filter((line) => line.status !== "voided");
	const list = useRef<HTMLUListElement>(null);
	const paid = toSen(order.paid_amount) - toSen(order.refunded_amount);

	// biome-ignore lint/correctness/useExhaustiveDependencies: a new item must scroll into view.
	useEffect(() => {
		list.current?.scrollTo({ top: list.current.scrollHeight });
	}, [lines.length]);

	return (
		<div className="grid min-h-0 flex-1 grid-rows-[1fr_auto] md:grid-cols-[1fr_24rem] md:grid-rows-1">
			<section className="flex min-h-0 flex-col p-6">
				<h1 className="pb-4 font-semibold text-2xl">{orderTitle(order)}</h1>
				<ul ref={list} className="min-h-0 flex-1 divide-y overflow-y-auto">
					{lines.map((line) => (
						<li key={line.id} className="flex gap-4 py-3 text-xl">
							<span className="w-10 shrink-0 tabular-nums">
								{line.quantity} ×
							</span>
							<span className="flex-1">
								{line.name}
								{line.modifiers.length > 0 && (
									<span className="block text-base text-muted-foreground">
										{line.modifiers.map((m) => m.option).join(" · ")}
									</span>
								)}
							</span>
							<span className="tabular-nums">{formatMoney(line.total)}</span>
						</li>
					))}
				</ul>
			</section>
			<section
				aria-live="polite"
				className="flex flex-col justify-end gap-4 border-t bg-muted/50 p-6 md:border-t-0 md:border-l"
			>
				<dl className="grid gap-2 text-lg">
					{[
						["Subtotal", toSen(order.subtotal)],
						["Discount", -toSen(order.discount_amount)],
						["Service charge", toSen(order.service_charge_amount)],
						["Tax", toSen(order.tax_amount)],
						["Paid", -paid],
					]
						.filter(([, sen]) => sen !== 0)
						.map(([label, sen]) => (
							<div key={label} className="flex justify-between">
								<dt className="text-muted-foreground">{label}</dt>
								<dd className="tabular-nums">
									{formatMoney(Number(sen) / 100)}
								</dd>
							</div>
						))}
				</dl>
				{order.pay && qr && (
					<figure className="grid justify-items-center gap-2">
						<img
							src={qr}
							alt="QR code to pay"
							className="w-64 rounded-lg bg-white p-2"
						/>
						<figcaption className="text-center text-xl">
							Scan with your phone camera to pay{" "}
							<b className="tabular-nums">{formatMoney(order.pay.amount)}</b>
						</figcaption>
					</figure>
				)}
				<div className="border-t pt-4">
					<p className="text-muted-foreground text-xl">To pay</p>
					<p className="font-bold text-5xl tabular-nums">
						{formatMoney(order.balance)}
					</p>
				</div>
			</section>
		</div>
	);
}

function Thanks({ order }: { order: PosOrder }) {
	const change = order.payments.at(-1)?.change;
	const { data: qr } = useQuery({
		queryKey: ["pos-customer-receipt", order.id],
		queryFn: () =>
			generateQRCode(`${window.location.origin}/r/${order.id}`, 480),
		staleTime: Number.POSITIVE_INFINITY,
	});

	return (
		<div
			aria-live="polite"
			className="grid flex-1 place-content-center justify-items-center gap-6 p-6 text-center"
		>
			<h1 className="font-bold text-5xl">Thank you!</h1>
			{!order.table && (
				<p className="text-3xl">
					Your order number{" "}
					<b className="block text-6xl tabular-nums">{order.daily_number}</b>
				</p>
			)}
			{toSen(change) > 0 ? (
				<p className="text-3xl">
					Your change{" "}
					<b className="block text-6xl tabular-nums">{formatMoney(change)}</b>
				</p>
			) : (
				<p className="text-3xl tabular-nums">{formatMoney(order.total)} paid</p>
			)}
			{order.points_earned > 0 && (
				<p className="text-2xl">You earned {order.points_earned} points</p>
			)}
			{qr && (
				<figure className="grid justify-items-center gap-2">
					<img src={qr} alt="QR code for your receipt" className="w-44" />
					<figcaption className="text-muted-foreground">
						Scan for your receipt and e-invoice
					</figcaption>
				</figure>
			)}
		</div>
	);
}
