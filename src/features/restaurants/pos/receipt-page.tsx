import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatToLocal } from "@/lib/datetime";
import {
	posPublicReceiptQueryOptions,
	useClaimPosEinvoice,
} from "@/server/api/pos";
import { BUYER_FIELDS } from "./einvoice-fields";
import { FieldInputs, initialValues } from "./modals/form-modal";
import { receiptRows } from "./print-rows";
import { ReceiptView } from "./receipt";

const CLAIMED_TEXT = {
	pending: "We are sending your e-invoice to LHDN.",
	submitted: "LHDN is checking your e-invoice. Come back in a few minutes.",
	valid: "Your e-invoice is ready.",
	invalid: "",
	cancelled: "",
};

/** What a diner sees after scanning the QR code on the receipt. */
export function ReceiptPage({ orderId }: { orderId: string }) {
	const { data: receipt } = useSuspenseQuery(
		posPublicReceiptQueryOptions(orderId),
	);
	const claim = useClaimPosEinvoice(orderId);
	const [values, setValues] = useState(() => initialValues(BUYER_FIELDS));
	const { order, timezone } = receipt;

	return (
		<main className="mx-auto grid max-w-md gap-6 p-4 py-8">
			<ReceiptView
				rows={receiptRows({
					order,
					restaurantName: receipt.restaurant_name,
					time: formatToLocal(order.closed_at ?? order.created_at, timezone),
				})}
			/>
			{order.einvoice && (
				<p className="rounded-lg border p-3 text-sm" role="status">
					{CLAIMED_TEXT[order.einvoice.status]}{" "}
					{order.einvoice.share_url && (
						<a
							href={order.einvoice.share_url}
							target="_blank"
							rel="noreferrer"
							className="font-medium underline"
						>
							Open it at LHDN
						</a>
					)}
				</p>
			)}
			{receipt.can_claim_einvoice && (
				<form
					className="grid gap-4"
					onSubmit={(event) => {
						event.preventDefault();
						claim.mutate(values);
					}}
				>
					<div>
						<h1 className="font-semibold text-lg">Get an e-invoice</h1>
						<p className="text-muted-foreground text-sm">
							For your tax claim. Ask before the end of this month. Your details
							go to the restaurant and LHDN only.
						</p>
					</div>
					{receipt.rejection && (
						<p className="text-destructive text-sm" role="alert">
							LHDN rejected the last try: {receipt.rejection}
						</p>
					)}
					<FieldInputs
						fields={BUYER_FIELDS}
						values={values}
						onChange={setValues}
					/>
					<Button type="submit" className="h-11" disabled={claim.isPending}>
						{claim.isPending ? "Sending..." : "Request e-invoice"}
					</Button>
				</form>
			)}
		</main>
	);
}
