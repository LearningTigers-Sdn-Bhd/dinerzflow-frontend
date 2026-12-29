import { ArrowLeft, Minus, Plus, X } from "lucide-react";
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
import { DiscountModal } from "./modals/discount-modal";
import { FieldsModal } from "./modals/form-modal";
import { MoveModal } from "./modals/move-modal";
import { PaymentModal } from "./modals/payment-modal";
import { SplitModal } from "./modals/split-modal";
import { formatMoney, toSen } from "./money";
import { hasPrinter, openDrawer } from "./printer";
import { printDocket, ReceiptModal } from "./receipt";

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
	const hasDrafts = order.lines.some((line) => line.status === "draft");
	const wasFired = order.lines.some((line) => line.status !== "draft");
	const cashRounding =
		restaurant.features?.find((f) => f.feature === "native_pos")?.config
			?.cash_rounding ?? true;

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

	const fire = async () => {
		const updated = await action
			.mutateAsync({ type: "fire" })
			.catch(() => null);
		if (updated) printDocket(order, updated, restaurant.timezone);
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

	const removeLine = (line: PosOrderLine) => {
		if (line.status === "draft") {
			action.mutate({ type: "remove_line", line_id: line.id });
			return;
		}
		open({
			title: `Void ${line.name}?`,
			description: "The kitchen already has this item.",
			Content: FieldsModal,
			payload: {
				fields: [{ name: "reason", label: "Reason" }, RESTOCK_FIELD],
				submitLabel: "Void item",
				destructive: true,
				onSubmit: ({ reason, restock }) =>
					action.mutateAsync({
						type: "remove_line",
						line_id: line.id,
						reason,
						restock: restock === "yes",
					}),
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
			className="flex flex-col gap-4 rounded-xl border bg-card p-4"
		>
			<header className="flex items-center gap-2">
				<Button
					size="icon-lg"
					variant="ghost"
					onClick={onLeave}
					aria-label="Back to tables"
				>
					<ArrowLeft />
				</Button>
				<div>
					<h2 className="font-semibold text-base">{orderTitle(order)}</h2>
					<p className="text-muted-foreground text-xs">
						Order #{order.number}
						{order.customer && ` · ${order.customer.name}`}
					</p>
				</div>
			</header>

			{order.lines.length === 0 ? (
				<p className="py-8 text-center text-muted-foreground text-sm">
					Tap a dish to add it.
				</p>
			) : (
				<ul className="divide-y">
					{order.lines.map((line) => (
						<li key={line.id} className="grid gap-1 py-2 text-sm">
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
							{(line.modifiers.length > 0 || line.note) && (
								<p className="text-muted-foreground text-xs">
									{[...line.modifiers.map((m) => m.option), line.note]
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
												size="icon"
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
												size="icon"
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
											size="icon"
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

			<dl className="grid gap-1 border-t pt-3 text-sm">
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
				<div className="flex justify-between font-bold text-lg">
					<dt>To pay</dt>
					<dd className="tabular-nums">{formatMoney(order.balance)}</dd>
				</div>
			</dl>

			<div className="grid grid-cols-2 gap-2">
				<Button
					className="h-12"
					variant="secondary"
					disabled={!hasDrafts || action.isPending}
					onClick={fire}
				>
					Send to kitchen
				</Button>
				<Button
					className="h-12"
					disabled={activeLines.length === 0 || action.isPending}
					onClick={pay}
				>
					Pay
				</Button>
			</div>
			<div className="flex flex-wrap gap-2">
				{order.discount_type ? (
					<Button
						variant="outline"
						disabled={action.isPending}
						onClick={() => action.mutate({ type: "remove_discount" })}
					>
						Remove discount
					</Button>
				) : (
					<Button
						variant="outline"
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
				{order.order_type === "dine_in" && (
					<Button
						variant="outline"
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
				<Button
					variant="outline"
					disabled={activeLines.length === 0}
					onClick={() => showReceipt(order)}
				>
					Print bill
				</Button>
				{(canManage || !wasFired) && (
					<Button variant="destructive" onClick={voidOrder}>
						Void
					</Button>
				)}
			</div>
		</section>
	);
}
