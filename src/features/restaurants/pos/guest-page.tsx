import {
	useQuery,
	useQueryClient,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Image } from "@/components/image-handler";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { useModal } from "@/hooks/use-modal";
import {
	posGuestPaymentQueryOptions,
	posGuestTableQueryOptions,
	posKeys,
	useSendPosGuestOrder,
	useStartPosGuestPayment,
} from "@/server/api/pos";
import type { PosGuestTable, PosModifier } from "@/server/api/pos/schema";
import { readSetting, writeSetting } from "./device";
import {
	GUEST_LANGUAGES,
	GUEST_TEXT,
	type GuestLanguage,
	translated,
} from "./guest-language";
import { ModifierModal } from "./modals/modifier-modal";
import { formatMoney, fromSen, toSen } from "./money";

type GuestItem = PosGuestTable["categories"][number]["items"][number];
type CartLine = {
	key: string;
	item: GuestItem;
	modifiers: PosModifier[];
	note: string;
	quantity: number;
};

const LANGUAGE = "guest-language";
const MAX_QUANTITY = 20;
const linePrice = ({ item, modifiers, quantity }: CartLine) => {
	const extras = modifiers.reduce((sum, chosen) => {
		const group = item.modifier_groups.find((g) => g.name === chosen.group);
		const option = group?.options.find((o) => o.name === chosen.option);
		return sum + toSen(option?.price);
	}, 0);
	return (toSen(item.current_price) + extras) * quantity;
};

/** The menu a diner opens with the QR code on the table. */
export function GuestPage({ token }: { token: string }) {
	const { open } = useModal();
	const { data: table } = useSuspenseQuery(posGuestTableQueryOptions(token));
	const send = useSendPosGuestOrder(token);
	const [language, setLanguage] = useState<GuestLanguage>("en");
	const text = GUEST_TEXT[language];
	const queryClient = useQueryClient();
	const startPayment = useStartPosGuestPayment(token);
	const [paymentId, setPaymentId] = useState<string | null>(null);
	const { data: payment } = useQuery({
		...posGuestPaymentQueryOptions(token, paymentId ?? ""),
		enabled: paymentId !== null,
	});
	const waiting = payment?.status === "pending";
	useEffect(() => {
		if (payment?.status !== "paid") return;
		queryClient.invalidateQueries({ queryKey: posKeys.guestTable(token) });
	}, [payment?.status, queryClient, token]);
	const [cart, setCart] = useState<CartLine[]>([]);
	// After the first paint, since the server does not know the phone's language.
	useEffect(() => {
		const known =
			readSetting(LANGUAGE) ?? navigator.language.slice(0, 2).toLowerCase();
		if (known in GUEST_TEXT) setLanguage(known as GuestLanguage);
	}, []);
	// One id per basket, so a retry on a weak signal does not order twice.
	const [batch, setBatch] = useState(() => crypto.randomUUID());

	const add = (item: GuestItem, modifiers: PosModifier[], note: string) => {
		const key = JSON.stringify([item.id, modifiers, note]);
		setCart((current) =>
			current.some((line) => line.key === key)
				? current.map((line) =>
						line.key === key
							? { ...line, quantity: Math.min(line.quantity + 1, MAX_QUANTITY) }
							: line,
					)
				: [...current, { key, item, modifiers, note, quantity: 1 }],
		);
	};

	const change = (key: string, by: number) =>
		setCart((current) =>
			current
				.map((line) =>
					line.key === key
						? { ...line, quantity: Math.min(line.quantity + by, MAX_QUANTITY) }
						: line,
				)
				.filter((line) => line.quantity > 0),
		);

	const submit = () =>
		send.mutate(
			{
				batch,
				lines: cart.map(({ item, modifiers, note, quantity }) => ({
					item_id: item.id,
					quantity,
					note,
					modifiers,
				})),
			},
			{
				onSuccess: () => {
					setCart([]);
					setBatch(crypto.randomUUID());
					toast.success(
						table.pay_first && !table.online_payment
							? text.orderReceived
							: text.orderSent,
					);
				},
			},
		);

	const canOrder = table.accepting && table.opened;
	const total = cart.reduce((sum, line) => sum + linePrice(line), 0);

	return (
		<main lang={language} className="mx-auto grid max-w-2xl gap-8 p-4 pb-40">
			<header className="flex items-start justify-between gap-4">
				<div>
					<h1 className="font-bold text-2xl">{table.restaurant_name}</h1>
					<p className="text-muted-foreground">
						{text.table} {table.table_number}
					</p>
				</div>
				<NativeSelect
					aria-label="Language"
					value={language}
					onChange={(event) => {
						setLanguage(event.target.value as GuestLanguage);
						writeSetting(LANGUAGE, event.target.value);
					}}
				>
					{Object.entries(GUEST_LANGUAGES).map(([code, name]) => (
						<NativeSelectOption key={code} value={code}>
							{name}
						</NativeSelectOption>
					))}
				</NativeSelect>
			</header>
			{!canOrder && (
				<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
					{table.accepting ? text.askToOpen : text.closed}
				</p>
			)}

			{payment && payment.status !== "cancelled" && (
				<section
					aria-live="polite"
					className="grid gap-3 rounded-xl border-2 border-primary p-4"
				>
					{payment.status === "pending" ? (
						<>
							<a
								href={payment.url}
								target="_blank"
								rel="noreferrer"
								className={buttonVariants({ className: "h-12" })}
							>
								{text.openPayment} · {formatMoney(payment.amount)}
							</a>
							<p className="text-muted-foreground text-sm">
								{text.waitingPayment}
							</p>
						</>
					) : payment.status === "paid" ? (
						<>
							<p className="font-semibold text-lg">{text.paid}</p>
							{payment.receipt_id && (
								<a className="underline" href={`/r/${payment.receipt_id}`}>
									{text.receipt}
								</a>
							)}
						</>
					) : (
						<p>{text.paymentProblem}</p>
					)}
				</section>
			)}

			{table.orders.map((order) => (
				<section
					key={order.number}
					aria-label={text.yourOrder}
					className="grid gap-2 rounded-xl border p-4 text-sm"
				>
					<h2 className="font-semibold text-base">{text.yourOrder}</h2>
					<ul className="grid gap-2">
						{order.lines.map((line) => (
							<li key={line.id} className="flex items-start gap-2">
								<span className="mr-auto">
									{line.quantity} × {line.name}
									{line.modifiers.length > 0 && (
										<span className="block text-muted-foreground text-xs">
											{line.modifiers.join(", ")}
										</span>
									)}
								</span>
								<Badge variant="outline">
									{table.pay_first && line.status === "draft"
										? text.notPaid
										: line.status !== "voided" && text[line.status]}
								</Badge>
								<span className="tabular-nums">{formatMoney(line.total)}</span>
							</li>
						))}
					</ul>
					<p className="flex justify-between border-t pt-2 font-semibold">
						<span>{text.toPay}</span>
						<span className="tabular-nums">{formatMoney(order.balance)}</span>
					</p>
					{table.online_payment && toSen(order.balance) > 0 && (
						<Button
							className="h-12"
							disabled={startPayment.isPending || waiting}
							onClick={() =>
								startPayment.mutate(order.number, {
									onSuccess: ({ id }) => setPaymentId(id),
								})
							}
						>
							{text.payNow}
						</Button>
					)}
					{table.pay_first &&
						!table.online_payment &&
						order.lines.some((line) => line.status === "draft") && (
							<p className="rounded-lg border border-warning/40 bg-warning/20 p-3">
								{text.payFirst}
							</p>
						)}
				</section>
			))}

			{table.categories.map((category) => (
				<section
					key={category.id}
					aria-label={translated(category, language)}
					className="grid gap-3"
				>
					<h2 className="font-semibold text-lg">
						{translated(category, language)}
					</h2>
					<ul className="grid gap-3">
						{category.items.map((item) => (
							<li
								key={item.id}
								className="flex items-center gap-3 rounded-xl border p-3"
							>
								{item.image_url && (
									<Image
										src={item.image_url}
										alt=""
										width={72}
										height={72}
										className="size-18 shrink-0 rounded-lg object-cover"
									/>
								)}
								<div className="mr-auto">
									<p className="font-medium">{translated(item, language)}</p>
									<p className="text-muted-foreground text-sm tabular-nums">
										{toSen(item.current_price) < toSen(item.price) && (
											<s className="mr-1">{formatMoney(item.price)}</s>
										)}
										{formatMoney(item.current_price)}
									</p>
								</div>
								<Button
									className="h-11"
									variant="outline"
									disabled={!canOrder}
									aria-label={`${text.add} ${translated(item, language)}`}
									onClick={() =>
										open({
											title: translated(item, language),
											Content: ModifierModal,
											payload: {
												item,
												text,
												onAdd: async (modifiers, note) =>
													add(item, modifiers, note),
											},
										})
									}
								>
									{text.add}
								</Button>
							</li>
						))}
					</ul>
				</section>
			))}

			{cart.length > 0 && (
				<section
					aria-label={text.basket}
					className="fixed inset-x-0 bottom-0 border-t bg-background p-4 shadow-lg"
				>
					<div className="mx-auto grid max-w-2xl gap-3">
						<ul className="grid max-h-[35vh] gap-2 overflow-y-auto text-sm">
							{cart.map((line) => (
								<li key={line.key} className="flex items-center gap-2">
									<span className="mr-auto">
										{translated(line.item, language)}
										<span className="block text-muted-foreground text-xs">
											{[...line.modifiers.map((m) => m.option), line.note]
												.filter(Boolean)
												.join(" · ")}
										</span>
									</span>
									<Button
										size="icon-lg"
										variant="outline"
										aria-label={`One less ${line.item.name}`}
										onClick={() => change(line.key, -1)}
									>
										<Minus />
									</Button>
									<span className="w-6 text-center tabular-nums">
										{line.quantity}
									</span>
									<Button
										size="icon-lg"
										variant="outline"
										aria-label={`One more ${line.item.name}`}
										disabled={line.quantity >= MAX_QUANTITY}
										onClick={() => change(line.key, 1)}
									>
										<Plus />
									</Button>
								</li>
							))}
						</ul>
						<Button
							className="h-12 justify-between"
							disabled={send.isPending || !canOrder}
							onClick={submit}
						>
							<span>{send.isPending ? text.sending : text.send}</span>
							<span className="tabular-nums">
								{formatMoney(fromSen(total))}
							</span>
						</Button>
					</div>
				</section>
			)}
		</main>
	);
}
