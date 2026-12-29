import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePosOrderAction } from "@/server/api/pos";
import {
	PAYMENT_METHODS,
	type PosOrder,
	type PosPaymentMethod,
} from "@/server/api/pos/schema";
import { equalShare, formatMoney, fromSen, roundCash, toSen } from "../money";
import { usePosRegister } from "../use-pos-register";
import { ModalForm } from "./form-modal";

export type PaymentPayload = {
	publicId: string;
	order: PosOrder;
	cashRounding: boolean;
	onPaid: (order: PosOrder, method: PosPaymentMethod) => void;
};

export function PaymentModal({
	payload: { publicId, order, cashRounding, onPaid },
	close,
}: ModalContentProps<PaymentPayload>) {
	const action = usePosOrderAction(publicId, order.id);
	const [method, setMethod] = useState<PosPaymentMethod>("cash");
	const [amount, setAmount] = useState(fromSen(toSen(order.balance)));
	const { register } = usePosRegister(publicId);
	const [tip, setTip] = useState("");
	const [tendered, setTendered] = useState("");
	const [reference, setReference] = useState("");
	// One key per opened dialog, so a retry after a dropped connection cannot charge twice.
	const [idempotencyKey] = useState(() => crypto.randomUUID());

	const balance = toSen(order.balance);
	const sum = toSen(amount) + toSen(tip);
	const cashDue = cashRounding ? roundCash(sum) : sum;
	const change = toSen(tendered) - cashDue;

	return (
		<ModalForm
			close={close}
			submitLabel={
				balance === 0
					? "Close bill"
					: `Take ${formatMoney((method === "cash" ? cashDue : sum) / 100)}`
			}
			onSubmit={async () => {
				const updated = await action.mutateAsync({
					type: "pay",
					payment_method: method,
					amount,
					tip,
					register_id: register?.id,
					tendered: method === "cash" ? tendered : undefined,
					reference: method === "cash" ? undefined : reference,
					idempotency_key: idempotencyKey,
				});
				close();
				onPaid(updated, method);
			}}
		>
			<p className="text-center font-bold text-3xl tabular-nums">
				{formatMoney(order.balance)}
			</p>
			<fieldset className="grid grid-cols-2 gap-2">
				<legend className="sr-only">Payment method</legend>
				{Object.entries(PAYMENT_METHODS).map(([value, label]) => (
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
			<div className="grid gap-1.5">
				<Label htmlFor="pos-amount">Amount to pay now</Label>
				<Input
					id="pos-amount"
					type="number"
					min={0}
					max={fromSen(balance)}
					step="0.01"
					required
					value={amount}
					onChange={(event) => setAmount(event.target.value)}
				/>
				<div className="flex flex-wrap gap-2">
					{[1, 2, 3, 4].map((people) => (
						<Button
							key={people}
							size="sm"
							variant="outline"
							onClick={() => setAmount(fromSen(equalShare(balance, people)))}
						>
							{people === 1 ? "Full" : `1/${people}`}
						</Button>
					))}
				</div>
			</div>
			{balance > 0 && (
				<div className="grid gap-1.5">
					<Label htmlFor="pos-tip">Tip (optional, on top of the bill)</Label>
					<Input
						id="pos-tip"
						type="number"
						min={0}
						step="0.01"
						value={tip}
						onChange={(event) => setTip(event.target.value)}
					/>
				</div>
			)}
			{method === "cash" ? (
				<div className="grid gap-1.5">
					<Label htmlFor="pos-tendered">
						Cash received (leave empty if exact)
					</Label>
					<Input
						id="pos-tendered"
						type="number"
						min={fromSen(cashDue)}
						step="0.01"
						value={tendered}
						onChange={(event) => setTendered(event.target.value)}
					/>
					<p className="text-muted-foreground" aria-live="polite">
						Cash due {formatMoney(cashDue / 100)}
						{tendered && change >= 0 && (
							<b className="text-foreground">
								{" "}
								· Change {formatMoney(change / 100)}
							</b>
						)}
					</p>
				</div>
			) : (
				<div className="grid gap-1.5">
					<Label htmlFor="pos-reference">Reference (optional)</Label>
					<Input
						id="pos-reference"
						value={reference}
						onChange={(event) => setReference(event.target.value)}
					/>
				</div>
			)}
		</ModalForm>
	);
}
