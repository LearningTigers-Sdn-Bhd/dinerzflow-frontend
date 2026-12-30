import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useModal } from "@/hooks/use-modal";
import { formatToLocal } from "@/lib/datetime";
import {
	posOrdersQueryOptions,
	posShiftQueryOptions,
	useIssuePosEinvoice,
	usePosOrderAction,
} from "@/server/api/pos";
import { PAYMENT_METHODS, type PosOrder } from "@/server/api/pos/schema";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { BUYER_FIELDS } from "./einvoice-fields";
import { EINVOICE_STATUS } from "./einvoice-page";
import { FieldsModal } from "./modals/form-modal";
import { formatMoney, fromSen, toSen } from "./money";
import { orderTitle } from "./order-ticket";
import { ReceiptModal } from "./receipt";
import { usePosRegister } from "./use-pos-register";

function OrderRow({
	restaurant,
	order,
	canManage,
}: {
	restaurant: Restaurant;
	order: PosOrder;
	canManage: boolean;
}) {
	const { open } = useModal();
	const action = usePosOrderAction(restaurant.id, order.id);
	const issue = useIssuePosEinvoice(restaurant.id);
	const { register } = usePosRegister(restaurant.id);

	const payments = order.payments.filter((payment) => !payment.refund_of_id);
	const paidBy = new Set(
		payments.map((payment) => PAYMENT_METHODS[payment.payment_method]),
	);
	const refundable = payments
		.map((payment) => ({
			...payment,
			left: order.payments
				.filter((refund) => refund.refund_of_id === payment.id)
				.reduce((sum, r) => sum - toSen(r.amount), toSen(payment.amount)),
		}))
		.filter((payment) => payment.left > 0);

	const refund = (payment: (typeof refundable)[number]) => {
		const idempotencyKey = crypto.randomUUID();
		open({
			title: `Refund ${PAYMENT_METHODS[payment.payment_method]}`,
			description: `Up to ${formatMoney(payment.left / 100)} goes back the way it was paid.`,
			Content: FieldsModal,
			payload: {
				fields: [
					{
						name: "amount",
						label: "Amount",
						type: "money",
						defaultValue: fromSen(payment.left),
					},
					{ name: "reason", label: "Reason" },
				],
				submitLabel: "Refund",
				destructive: true,
				onSubmit: ({ amount, reason }) =>
					action.mutateAsync({
						type: "refund",
						payment_id: payment.id,
						amount,
						reason,
						register_id: register?.id,
						idempotency_key: idempotencyKey,
					}),
			},
		});
	};

	return (
		<TableRow>
			<TableCell className="font-medium">#{order.number}</TableCell>
			<TableCell>{orderTitle(order)}</TableCell>
			<TableCell>
				{order.closed_at && formatToLocal(order.closed_at, restaurant.timezone)}
			</TableCell>
			<TableCell>{[...paidBy].join(", ") || "Free"}</TableCell>
			<TableCell className="text-right tabular-nums">
				{formatMoney(order.total)}
				{toSen(order.refunded_amount) > 0 && (
					<p className="text-destructive text-xs">
						-{formatMoney(order.refunded_amount)} refunded
					</p>
				)}
			</TableCell>
			<TableCell>
				<div className="flex flex-wrap items-center justify-end gap-2">
					<Button
						className="h-10"
						variant="outline"
						onClick={() =>
							open({
								title: "Receipt",
								Content: ReceiptModal,
								payload: {
									order,
									restaurantName: restaurant.name,
									timezone: restaurant.timezone,
								},
							})
						}
					>
						Receipt
					</Button>
					{order.einvoice ? (
						<Badge variant={EINVOICE_STATUS[order.einvoice.status].variant}>
							E-invoice: {EINVOICE_STATUS[order.einvoice.status].label}
						</Badge>
					) : (
						toSen(order.paid_amount) > toSen(order.refunded_amount) && (
							<Button
								className="h-10"
								variant="outline"
								onClick={() =>
									open({
										title: `E-invoice for order #${order.number}`,
										description:
											"The diner can also fill this in from the QR code on the receipt.",
										Content: FieldsModal,
										payload: {
											fields: BUYER_FIELDS,
											submitLabel: "Send to LHDN",
											onSubmit: (buyer) =>
												issue.mutateAsync({ orderId: order.id, buyer }),
										},
									})
								}
							>
								E-invoice
							</Button>
						)
					)}
					{canManage &&
						refundable.map((payment) => (
							<Button
								key={payment.id}
								variant="outline"
								className="h-10 text-destructive"
								onClick={() => refund(payment)}
							>
								Refund
								{refundable.length > 1 &&
									` ${PAYMENT_METHODS[payment.payment_method]} ${formatMoney(payment.left / 100)}`}
							</Button>
						))}
				</div>
			</TableCell>
		</TableRow>
	);
}

export function OrdersPage({
	restaurant,
	canManage,
}: {
	restaurant: Restaurant;
	canManage: boolean;
}) {
	const [page, setPage] = useState(1);
	const [showAll, setShowAll] = useState(false);
	const [number, setNumber] = useState("");
	const { register } = usePosRegister(restaurant.id);
	const { data: shift, isError: isShiftUnknown } = useQuery({
		...posShiftQueryOptions(restaurant.id, register?.id),
		enabled: Boolean(register),
	});
	const inShift = Boolean(shift) && !showAll;
	// A receipt number is looked up in every shift.
	const filter = number ? { number } : inShift ? { shiftId: shift?.id } : {};
	const { data, isPending, error } = useQuery({
		...posOrdersQueryOptions(restaurant.id, "paid", page, filter),
		enabled: shift !== undefined || isShiftUnknown,
		placeholderData: keepPreviousData,
	});

	const show = (all: boolean) => {
		setShowAll(all);
		setNumber("");
		setPage(1);
	};

	return (
		<div className="grid gap-4">
			<div className="flex flex-wrap items-center gap-2">
				<Button
					className="h-11 px-4"
					variant={inShift && !number ? "default" : "outline"}
					aria-pressed={inShift && !number}
					disabled={!shift}
					onClick={() => show(false)}
				>
					This shift
				</Button>
				<Button
					className="h-11 px-4"
					variant={inShift || number ? "outline" : "default"}
					aria-pressed={!inShift && !number}
					onClick={() => show(true)}
				>
					All orders
				</Button>
				<Input
					className="ml-auto h-11 w-full sm:w-56"
					inputMode="numeric"
					placeholder="Find order number"
					aria-label="Find order number"
					value={number}
					onChange={(event) => {
						setNumber(event.target.value.replace(/\D/g, "").slice(0, 9));
						setPage(1);
					}}
				/>
			</div>
			{error ? (
				<p className="text-destructive">{error.message}</p>
			) : isPending ? (
				<p className="text-muted-foreground">Loading...</p>
			) : data.data.length === 0 ? (
				<p className="py-16 text-center text-muted-foreground">
					{number
						? `No paid order #${number}.`
						: inShift
							? "No paid orders in this shift yet."
							: "Paid orders show up here."}
				</p>
			) : (
				<>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Order</TableHead>
								<TableHead>Type</TableHead>
								<TableHead>Paid at</TableHead>
								<TableHead>Paid by</TableHead>
								<TableHead className="text-right">Total</TableHead>
								<TableHead />
							</TableRow>
						</TableHeader>
						<TableBody>
							{data.data.map((order) => (
								<OrderRow
									key={order.id}
									restaurant={restaurant}
									order={order}
									canManage={canManage}
								/>
							))}
						</TableBody>
					</Table>
					<div className="flex items-center justify-end gap-2 text-sm">
						<Button
							variant="outline"
							disabled={page === 1}
							onClick={() => setPage(page - 1)}
						>
							Previous
						</Button>
						Page {page} of {data.meta?.totalPages ?? 1}
						<Button
							variant="outline"
							disabled={page >= (data.meta?.totalPages ?? 1)}
							onClick={() => setPage(page + 1)}
						>
							Next
						</Button>
					</div>
				</>
			)}
		</div>
	);
}
