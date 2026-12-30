import { ArrowLeft, Minus, Plus, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useModal } from "@/hooks/use-modal";
import { usePosOrderAction } from "@/server/api/pos";
import type {
	PosLineStatus,
	PosOrder,
	PosOrderLine,
	PosPaymentMethod,
} from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { showCustomer } from "./customer-channel";
import { DiscountModal } from "./modals/discount-modal";
import { FireModal } from "./modals/fire-modal";
import { FieldsModal } from "./modals/form-modal";
import { MemberModal } from "./modals/member-modal";
import { MergeModal } from "./modals/merge-modal";
import { MoveModal } from "./modals/move-modal";
import { PaymentModal } from "./modals/payment-modal";
import { SplitModal } from "./modals/split-modal";
import { formatMoney, toSen } from "./money";
import { hasPrinter, openDrawer } from "./printer";
import { printCancelled, printDocket, ReceiptModal } from "./receipt";

const LINE_STATUS: Record<
	PosLineStatus,
	{ label: string; variant: BadgeVariant }
> = {
	draft: { label: "New", variant: "outline" },
	sent: { label: "In kitchen", variant: "warning" },
	ready: { label: "Ready", variant: "success" },
	served: { label: "Served", variant: "secondary" },
	voided: { label: "Voided", variant: "destructive" },
};

const RESTOCK_FIELD = {
	name: "restock",
	label: "Ingredients",
	options: [
		{ value: "", label: "Already used" },
		{ value: "yes", label: "Not cooked, put back in stock" },
	],
};

export function orderTitle(order: PosOrder) {
	if (order.table) return `Table ${order.table.table_number}`;
	return order.order_type === "takeaway" ? "Takeaway" : "Walk-in";
}

export function OrderTicket({
	restaurant,
	order,
	canManage,
	onLeave,
}: {
	restaurant: Restaurant;
	order: PosOrder;
	canManage: boolean;
	onLeave: () => void;
}) {
	const { open } = useModal();
	const action = usePosOrderAction(restaurant.id, order.id);
	const publicId = restaurant.id;

	const activeLines = order.lines.filter((line) => line.status !== "voided");
	const drafts = order.lines.filter((line) => line.status === "draft");
	const wasFired = order.lines.some((line) => line.status !== "draft");
	const config = restaurant.features?.find(
		(f) => f.feature === "native_pos",
	)?.config;
	const cashRounding = config?.cash_rounding ?? true;
	// Payment sends these to the kitchen.
	const awaitsPayment =
		(config?.qr_pay_first ?? false) && drafts.some((line) => line.from_guest);
	const canSend = awaitsPayment
		? drafts.some((line) => !line.from_guest)
		: drafts.length > 0;

	const showReceipt = (shown: PosOrder) =>
		open({
			title: shown.status === "paid" ? "Receipt" : "Bill",
			Content: ReceiptModal,
			payload: {
				order: shown,
				restaurantName: restaurant.name,
				timezone: restaurant.timezone,
			},
		});

	const kickDrawer = async () => {
		try {
			if (await hasPrinter()) await openDrawer();
		} catch (error) {
			toast.error(`The drawer did not open. ${(error as Error).message}`);
		}
	};

	const fire = async (lineIds?: number[]) => {
		const updated = await action.mutateAsync({
			type: "fire",
			line_ids: lineIds,
		});
		printDocket(order, updated, restaurant.timezone);
	};

	const pay = () =>
		open({
			title: `Pay order #${order.number}`,
			Content: PaymentModal,
			payload: {
				publicId,
				order,
				cashRounding,
				onPaid: async (updated: PosOrder, method: PosPaymentMethod) => {
					if (method === "cash") kickDrawer();
					if (updated.status === "paid") {
						showCustomer(publicId, updated);
						// Paying also sends whatever was not in the kitchen yet.
						printDocket(order, updated, restaurant.timezone);
						onLeave();
						showReceipt(updated);
					} else {
						toast.success(`${formatMoney(updated.balance)} left to pay`);
					}
				},
			},
		});

	const setGuests = (guests: number) =>
		action.mutate({ type: "guests", guests });

	const removeLine = (line: PosOrderLine) => {
		if (line.status === "draft") {
			action.mutate({ type: "remove_line", line_id: line.id });
			return;
		}
		open({
			title: `Void ${line.name}?`,
			description:
				line.status === "served"
					? "This item was already served."
					: "The kitchen has this item. Its screen will show that it is cancelled.",
			Content: FieldsModal,
			payload: {
				fields: [{ name: "reason", label: "Reason" }, RESTOCK_FIELD],
				submitLabel: "Void item",
				destructive: true,
				onSubmit: async ({ reason, restock }) => {
					await action.mutateAsync({
						type: "remove_line",
						line_id: line.id,
						reason,
						restock: restock === "yes",
					});
					printCancelled(order, [line.id], restaurant.timezone);
				},
			},
		});
	};

	const voidOrder = () =>
		open({
			title: `Void order #${order.number}?`,
			Content: FieldsModal,
			payload: {
				fields: [
					{ name: "reason", label: "Reason", optional: !wasFired },
					...(wasFired ? [RESTOCK_FIELD] : []),
				],
				submitLabel: "Void order",
				destructive: true,
				onSubmit: async ({ reason, restock }) => {
					await action.mutateAsync({
						type: "void",
						reason,
						restock: restock === "yes",
					});
					printCancelled(
						order,
						order.lines.map((line) => line.id),
						restaurant.timezone,
					);
					onLeave();
				},
			},
		});

	const totals: [string, string][] = [
		["Subtotal", order.subtotal],
		[order.discount_reason ?? "Discount", `-${order.discount_amount}`],
		["Service charge", order.service_charge_amount],
		["Tax", order.tax_amount],
		["Paid", `-${Number(order.paid_amount) - Number(order.refunded_amount)}`],
	];

	return (
		<section
			aria-label={`Order ${order.number}`}
			className="flex flex-col gap-3 rounded-xl border bg-card p-4 md:min-h-0 md:overflow-y-auto"
		>
			<header className="flex shrink-0 items-center gap-2">
				<Button
					size="icon-lg"
					variant="ghost"
					onClick={onLeave}
					aria-label="Back to tables"
				>
					<ArrowLeft />
				</Button>
				<div className="min-w-0 flex-1">
					<h2 className="font-semibold text-lg">{orderTitle(order)}</h2>
					<p className="text-muted-foreground text-xs">
						Order #{order.number}
						{order.customer && ` · ${order.customer.name}`}
					</p>
				</div>
				{order.order_type === "dine_in" && (
					<fieldset
						className="flex items-center gap-1"
						aria-label="Number of guests"
					>
						<Button
							size="icon-lg"
							variant="outline"
							aria-label="One guest less"
							disabled={order.guests === 1 || action.isPending}
							onClick={() => setGuests(order.guests - 1)}
						>
							<Minus />
						</Button>
						<span className="flex min-w-10 items-center justify-center gap-1 text-sm tabular-nums">
							<Users className="size-4" /> {order.guests}
						</span>
						<Button
							size="icon-lg"
							variant="outline"
							aria-label="One more guest"
							disabled={action.isPending}
							onClick={() => setGuests(order.guests + 1)}
						>
							<Plus />
						</Button>
					</fieldset>
				)}
			</header>

			{order.lines.length === 0 ? (
				<p className="flex-1 py-8 text-center text-muted-foreground text-sm">
					Tap a dish to add it.
				</p>
			) : (
				<ul className="min-h-24 flex-1 divide-y md:overflow-y-auto">
					{order.lines.map((line) => (
						<li key={line.id} className="grid gap-1 py-2 pr-1 text-sm">
							<div className="flex justify-between gap-2">
								<span
									className={
										line.status === "voided" ? "line-through opacity-60" : ""
									}
								>
									{line.quantity} × {line.name}
								</span>
								<span className="tabular-nums">{formatMoney(line.total)}</span>
							</div>
							{(line.modifiers.length > 0 || line.note || line.promotion) && (
								<p className="text-muted-foreground text-xs">
									{[
										line.promotion,
										...line.modifiers.map((m) => m.option),
										line.note,
									]
										.filter(Boolean)
										.join(" · ")}
								</p>
							)}
							<div className="flex items-center justify-between">
								<div className="flex gap-1">
									<Badge variant={LINE_STATUS[line.status].variant}>
										{LINE_STATUS[line.status].label}
									</Badge>
									{line.from_guest && <Badge variant="outline">Guest</Badge>}
								</div>
								<div className="flex gap-1">
									{line.status === "draft" && (
										<>
											<Button
												size="icon-lg"
												variant="outline"
												aria-label={`One less ${line.name}`}
												disabled={line.quantity === 1 || action.isPending}
												onClick={() =>
													action.mutate({
														type: "update_line",
														line_id: line.id,
														quantity: line.quantity - 1,
													})
												}
											>
												<Minus />
											</Button>
											<Button
												size="icon-lg"
												variant="outline"
												aria-label={`One more ${line.name}`}
												disabled={action.isPending}
												onClick={() =>
													action.mutate({
														type: "update_line",
														line_id: line.id,
														quantity: line.quantity + 1,
													})
												}
											>
												<Plus />
											</Button>
										</>
									)}
									{(line.status === "draft" ||
										(canManage && line.status !== "voided")) && (
										<Button
											size="icon-lg"
											variant="ghost"
											aria-label={`Remove ${line.name}`}
											disabled={action.isPending}
											onClick={() => removeLine(line)}
										>
											<X />
										</Button>
									)}
								</div>
							</div>
						</li>
					))}
				</ul>
			)}

			<dl className="grid shrink-0 gap-1 border-t pt-3 text-sm">
				{totals
					.filter(
						([label, value]) => label === "Subtotal" || toSen(value) !== 0,
					)
					.map(([label, value]) => (
						<div key={label} className="flex justify-between">
							<dt className="text-muted-foreground">{label}</dt>
							<dd className="tabular-nums">{formatMoney(value)}</dd>
						</div>
					))}
				<div className="flex justify-between font-bold text-xl">
					<dt>To pay</dt>
					<dd className="tabular-nums">{formatMoney(order.balance)}</dd>
				</div>
			</dl>

			<div className="flex shrink-0 flex-wrap gap-2">
				{order.customer ? (
					<Button
						variant="outline"
						className="h-10"
						disabled={action.isPending || order.voucher_code !== null}
						onClick={() => action.mutate({ type: "member", member_id: null })}
					>
						Remove member
					</Button>
				) : (
					<Button
						variant="outline"
						className="h-10"
						onClick={() =>
							open({
								title: "Member",
								description: "One point for every ringgit spent.",
								Content: MemberModal,
								payload: { publicId, order },
							})
						}
					>
						Member
					</Button>
				)}
				{order.discount_type ? (
					<Button
						variant="outline"
						className="h-10"
						// What a manager approved, only a manager takes away. Vouchers belong to the customer.
						disabled={action.isPending || (!canManage && !order.voucher_code)}
						onClick={() => action.mutate({ type: "remove_discount" })}
					>
						Remove discount
					</Button>
				) : (
					<Button
						variant="outline"
						className="h-10"
						disabled={activeLines.length === 0}
						onClick={() =>
							open({
								title: "Discount",
								Content: DiscountModal,
								payload: { publicId, order, canManage },
							})
						}
					>
						Discount
					</Button>
				)}
				<Button
					variant="outline"
					className="h-10"
					disabled={activeLines.length === 0}
					onClick={() =>
						open({
							title: "Split bill",
							description: "Choose how many of each item go on a new bill.",
							Content: SplitModal,
							payload: { publicId, order },
						})
					}
				>
					Split
				</Button>
				<Button
					variant="outline"
					className="h-10"
					onClick={() =>
						open({
							title: "Merge bills",
							description: "The other bill closes and its items move here.",
							Content: MergeModal,
							payload: { publicId, order },
						})
					}
				>
					Merge
				</Button>
				{order.order_type === "dine_in" && (
					<Button
						variant="outline"
						className="h-10"
						onClick={() =>
							open({
								title: "Move order",
								Content: MoveModal,
								payload: { publicId, order },
							})
						}
					>
						Move
					</Button>
				)}
				{drafts.length > 1 && !awaitsPayment && (
					<Button
						variant="outline"
						className="h-10"
						onClick={() =>
							open({
								title: "Send some items",
								description:
									"The rest waits until you send it or take payment.",
								Content: FireModal,
								payload: { lines: drafts, onFire: fire },
							})
						}
					>
						Send some
					</Button>
				)}
				<Button
					variant="outline"
					className="h-10"
					disabled={activeLines.length === 0}
					onClick={() => showReceipt(order)}
				>
					Print bill
				</Button>
				{(canManage || !wasFired) && (
					<Button variant="destructive" className="h-10" onClick={voidOrder}>
						Void
					</Button>
				)}
			</div>
			{awaitsPayment && (
				<p className="shrink-0 rounded-lg border border-warning/40 bg-warning/20 p-2 text-sm">
					QR order: take payment first, then it goes to the kitchen.
				</p>
			)}
			<div className="grid shrink-0 grid-cols-2 gap-2">
				<Button
					className="h-14 text-base"
					variant="secondary"
					disabled={!canSend || action.isPending}
					// The mutation already told the user what went wrong.
					onClick={() => fire().catch(() => undefined)}
				>
					Send to kitchen
				</Button>
				<Button
					className="h-14 text-base"
					disabled={activeLines.length === 0 || action.isPending}
					onClick={pay}
				>
					Pay
				</Button>
			</div>
		</section>
	);
}
