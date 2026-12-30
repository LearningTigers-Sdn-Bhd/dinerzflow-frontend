import { useEffect, useRef } from "react";
import type { PosOrder } from "@/server/api/pos/schema";

/** pay is the payment page the customer scans to pay online. */
export type CustomerOrder = PosOrder & {
	pay?: { url: string; amount: string };
};

// shortcut: reaches windows of this browser only. Send it through the server once the screen must be a separate tablet.
const open = (publicId: string) =>
	new BroadcastChannel(`dinerzflow-pos-customer:${publicId}`);
const HELLO = "hello";

export function showCustomer(publicId: string, order: CustomerOrder | null) {
	const channel = open(publicId);
	channel.postMessage(order);
	channel.close();
}

/** Keeps the customer screen on the bill the cashier has open. */
export function useShowCustomer(publicId: string, order: CustomerOrder | null) {
	const latest = useRef(order);

	useEffect(() => {
		latest.current = order;
		showCustomer(publicId, order);
	}, [publicId, order]);

	useEffect(() => {
		const channel = open(publicId);
		// A screen that opens later asks for the current bill.
		channel.onmessage = ({ data }) => {
			if (data === HELLO) channel.postMessage(latest.current);
		};
		return () => {
			channel.postMessage(null);
			channel.close();
		};
	}, [publicId]);
}

export function listenAsCustomer(
	publicId: string,
	onOrder: (order: CustomerOrder | null) => void,
) {
	const channel = open(publicId);
	channel.onmessage = ({ data }) => {
		if (data !== HELLO) onOrder(data);
	};
	channel.postMessage(HELLO);
	return () => channel.close();
}
