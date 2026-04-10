import { createContext, type ReactNode, useContext, useRef } from "react";
import { useStore } from "zustand";
import type { Voucher } from "@/server/api/vouchers/schema";
import {
	createDistributeVoucherStore,
	type DistributeVoucherStore,
} from "./distribute-voucher-store";

const DistributeVoucherStoreContext = createContext<ReturnType<
	typeof createDistributeVoucherStore
> | null>(null);

export function DistributeVoucherStoreProvider({
	initialVouchers,
	children,
}: {
	initialVouchers?: Voucher[];
	children: ReactNode;
}) {
	const storeRef = useRef<ReturnType<
		typeof createDistributeVoucherStore
	> | null>(null);

	if (!storeRef.current) {
		storeRef.current = createDistributeVoucherStore(initialVouchers);
	}

	return (
		<DistributeVoucherStoreContext.Provider value={storeRef.current}>
			{children}
		</DistributeVoucherStoreContext.Provider>
	);
}

export function useDistributeVoucherStore<T>(
	selector: (state: DistributeVoucherStore) => T,
) {
	const store = useContext(DistributeVoucherStoreContext);
	if (!store) {
		throw new Error(
			"useDistributeVoucherStore must be used inside DistributeVoucherStoreProvider",
		);
	}

	return useStore(store, selector);
}
