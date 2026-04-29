import type {
	Subscription,
	SubscriptionConsumer,
	SubscriptionMixin,
} from "@rails/actioncable";
import { useEffect, useRef } from "react";
import { getActionCableConsumer } from "@/lib/action-cable";

export interface RedemptionBroadcastData {
	status: "success" | "error";
	message: string;
	redemption: {
		original_transaction_amount: number;
		final_transaction_amount: number;
		discounted_transaction_amount: number;
	};
}

export function useVoucherRedemptionChannel(
	voucherPublicId: string | undefined,
	onSuccess: (data: RedemptionBroadcastData) => void,
) {
	const subscriptionRef = useRef<Subscription | null>(null);

	useEffect(() => {
		if (!voucherPublicId) return;

		const consumer = getActionCableConsumer();
		const subscription = consumer.subscriptions.create(
			{
				channel: "Vouchers::RedemptionChannel",
				id: voucherPublicId,
			},
			{
				connected() {
					console.info("Voucher redemption channel connected", voucherPublicId);
				},
				disconnected() {
					console.warn(
						"Voucher redemption channel disconnected",
						voucherPublicId,
					);
				},
				rejected() {
					console.error("Voucher redemption channel rejected", voucherPublicId);
				},
				received(data: RedemptionBroadcastData) {
					if (data?.status === "success") {
						onSuccess(data);
						return;
					}

					console.warn("Unexpected voucher redemption payload", data);
				},
			} satisfies SubscriptionMixin &
				ThisType<SubscriptionConsumer & Subscription>,
		);

		subscriptionRef.current = subscription;

		return () => {
			if (subscriptionRef.current) {
				subscriptionRef.current.unsubscribe();
				subscriptionRef.current = null;
			}
		};
	}, [voucherPublicId, onSuccess]);
}
