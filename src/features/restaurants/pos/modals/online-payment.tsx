import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { generateQRCode } from "@/lib/qr-code-utils";
import {
	posOnlinePaymentQueryOptions,
	usePosOnlinePaymentAction,
} from "@/server/api/pos";
import type { PosOnlinePayment, PosOrder } from "@/server/api/pos/schema";
import { showCustomer } from "../customer-channel";
import { formatMoney } from "../money";

/** The QR code a customer scans to pay. It closes by itself once the gateway has the money. */
export function OnlinePayment({
	publicId,
	order,
	payment,
	onPaid,
	onStop,
}: {
	publicId: string;
	order: PosOrder;
	payment: PosOnlinePayment;
	onPaid: (order: PosOrder) => void;
	onStop: () => void;
}) {
	const { data: current = payment } = useQuery(
		posOnlinePaymentQueryOptions(publicId, payment.id),
	);
	const { data: qr } = useQuery({
		queryKey: ["pos-online-qr", payment.url],
		queryFn: () => generateQRCode(payment.url, 480),
		staleTime: Number.POSITIVE_INFINITY,
	});
	const action = usePosOnlinePaymentAction(publicId);
	const isDone = useRef(false);

	useEffect(() => {
		showCustomer(publicId, {
			...order,
			pay: { url: payment.url, amount: payment.amount },
		});
		return () => {
			if (!isDone.current) showCustomer(publicId, order);
		};
	}, [publicId, order, payment]);

	useEffect(() => {
		if (!current.order || isDone.current) return;
		isDone.current = true;
		onPaid(current.order);
	}, [current.order, onPaid]);

	return (
		<div className="grid gap-4">
			<p className="text-center font-bold text-3xl tabular-nums">
				{formatMoney(payment.amount)}
			</p>
			{current.status === "pending" ? (
				<>
					{qr && (
						<img
							src={qr}
							alt="QR code to pay"
							className="mx-auto w-60 rounded-lg bg-white p-2"
						/>
					)}
					<p className="text-center" role="status">
						Waiting for the payment. The customer scans this with the phone
						camera.
					</p>
				</>
			) : (
				<p role="alert" className="text-center text-destructive">
					{current.status === "unapplied"
						? `The customer paid, but the bill could not take it. ${current.error} A manager finds it in POS setup, under Payments.`
						: "This code has run out. Start again."}
				</p>
			)}
			<DialogFooter>
				<Button
					variant="outline"
					disabled={action.isPending}
					onClick={async () => {
						if (current.status !== "pending") return onStop();
						const stopped = await action
							.mutateAsync({ type: "cancel", id: payment.id })
							.catch(() => null);
						// Paid a moment before: the answer brings the order, and the bill closes.
						if (stopped?.order) {
							isDone.current = true;
							onPaid(stopped.order);
						} else if (stopped) onStop();
					}}
				>
					{current.status === "pending" ? "Stop and pay another way" : "Back"}
				</Button>
			</DialogFooter>
		</div>
	);
}
