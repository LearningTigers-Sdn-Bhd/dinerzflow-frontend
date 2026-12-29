import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

	const refundable = order.payments
		.filter((payment) => !payment.refund_of_id)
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
			<TableCell>#{order.number}</TableCell>
			<TableCell>{orderTitle(order)}</TableCell>
			<TableCell>
				{order.closed_at && formatToLocal(order.closed_at, restaurant.timezone)}
			</TableCell>
			<TableCell className="text-right tabular-nums">
				{formatMoney(order.total)}
				{toSen(order.refunded_amount) > 0 && (
					<p className="text-destructive text-xs">
						-{formatMoney(order.refunded_amount)} refunded
					</p>
				)}
			</TableCell>
			<TableCell>
				<div className="flex flex-wrap justify-end gap-2">
					<Button
						size="sm"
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
								size="sm"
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
								size="sm"
								variant="destructive"
								onClick={() => refund(payment)}
							>
								Refund {PAYMENT_METHODS[payment.payment_method]}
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
	const { data, isPending, error } = useQuery(
		posOrdersQueryOptions(restaurant.id, "paid", page),
	);

	if (isPending) return <p className="text-muted-foreground">Loading...</p>;
	if (error) return <p className="text-destructive">{error.message}</p>;
	if (!data.data.length) {
		return (
			<p className="py-16 text-center text-muted-foreground">
				Paid orders show up here.
			</p>
		);
	}

	return (
		<div className="grid gap-4">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Order</TableHead>
						<TableHead>Type</TableHead>
						<TableHead>Paid at</TableHead>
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
		</div>
	);
}
