import { useSuspenseQuery } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Image } from "@/components/image-handler";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import {
	posGuestTableQueryOptions,
	useSendPosGuestOrder,
} from "@/server/api/pos";
import type {
	PosGuestTable,
	PosLineStatus,
	PosModifier,
} from "@/server/api/pos/schema";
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

const MAX_QUANTITY = 20;
const STATUS: Record<PosLineStatus, string> = {
	draft: "Waiting for staff",
	sent: "In the kitchen",
	ready: "Ready",
	served: "Served",
	voided: "",
};

const linePrice = ({ item, modifiers, quantity }: CartLine) => {
	const extras = modifiers.reduce((sum, chosen) => {
		const group = item.modifier_groups.find((g) => g.name === chosen.group);
		const option = group?.options.find((o) => o.name === chosen.option);
		return sum + toSen(option?.price);
	}, 0);
	return (toSen(item.price) + extras) * quantity;
};

/** The menu a diner opens with the QR code on the table. */
export function GuestPage({ token }: { token: string }) {
	const { open } = useModal();
	const { data: table } = useSuspenseQuery(posGuestTableQueryOptions(token));
	const send = useSendPosGuestOrder(token);
	const [cart, setCart] = useState<CartLine[]>([]);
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
					toast.success("Order sent");
				},
			},
		);

	const total = cart.reduce((sum, line) => sum + linePrice(line), 0);

	return (
		<main className="mx-auto grid max-w-2xl gap-8 p-4 pb-40">
			<header>
				<h1 className="font-bold text-2xl">{table.restaurant_name}</h1>
				<p className="text-muted-foreground">Table {table.table_number}</p>
			</header>
			{!table.accepting && (
				<p className="rounded-lg border border-warning/40 bg-warning/20 p-3 text-sm">
					You can read the menu, but the kitchen is not taking orders here right
					now. Please ask our staff.
				</p>
			)}

			{table.orders.map((order) => (
				<section
					key={order.number}
					aria-label="Your order"
					className="grid gap-2 rounded-xl border p-4 text-sm"
				>
					<h2 className="font-semibold text-base">Your order</h2>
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
								<Badge variant="outline">{STATUS[line.status]}</Badge>
								<span className="tabular-nums">{formatMoney(line.total)}</span>
							</li>
						))}
					</ul>
					<p className="flex justify-between border-t pt-2 font-semibold">
						<span>To pay, with charges and tax</span>
						<span className="tabular-nums">{formatMoney(order.balance)}</span>
					</p>
				</section>
			))}

			{table.categories.map((category) => (
				<section
					key={category.id}
					aria-label={category.name}
					className="grid gap-3"
				>
					<h2 className="font-semibold text-lg">{category.name}</h2>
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
									<p className="font-medium">{item.name}</p>
									<p className="text-muted-foreground text-sm tabular-nums">
										{formatMoney(item.price)}
									</p>
								</div>
								<Button
									className="h-11"
									variant="outline"
									disabled={!table.accepting}
									aria-label={`Add ${item.name}`}
									onClick={() =>
										open({
											title: item.name,
											Content: ModifierModal,
											payload: {
												item,
												onAdd: async (modifiers, note) =>
													add(item, modifiers, note),
											},
										})
									}
								>
									Add
								</Button>
							</li>
						))}
					</ul>
				</section>
			))}

			{cart.length > 0 && (
				<section
					aria-label="Basket"
					className="fixed inset-x-0 bottom-0 border-t bg-background p-4 shadow-lg"
				>
					<div className="mx-auto grid max-w-2xl gap-3">
						<ul className="grid max-h-[35vh] gap-2 overflow-y-auto text-sm">
							{cart.map((line) => (
								<li key={line.key} className="flex items-center gap-2">
									<span className="mr-auto">
										{line.item.name}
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
							disabled={send.isPending}
							onClick={submit}
						>
							<span>{send.isPending ? "Sending..." : "Send order"}</span>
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
