import { useQuery } from "@tanstack/react-query";
import { createFeatureContext } from "@/lib/create-feature-context";
import { voucherBatchDetailQueryOptions } from "@/server/api/voucher-batches";
import type { VoucherBatchDetail } from "@/server/api/voucher-batches/schema";

export type CustomerTableContextValue = {
	data: VoucherBatchDetail | undefined;
	isLoading: boolean;
	isError: boolean;
	error: Error | null;
};

const [useCustomerTable, Provider] =
	createFeatureContext<CustomerTableContextValue>("CustomerTable");

export { useCustomerTable };

export function CustomerTableProvider({
	restaurantPublicId,
	batchPublicId,
	children,
}: {
	restaurantPublicId: string;
	batchPublicId: string;
	children: React.ReactNode;
}) {
	const {
		data: response,
		isLoading,
		isError,
		error,
	} = useQuery(
		voucherBatchDetailQueryOptions(restaurantPublicId, batchPublicId),
	);

	const value: CustomerTableContextValue = {
		data: response?.data,
		isLoading,
		isError,
		error: error as Error | null,
	};

	return <Provider value={value}>{children}</Provider>;
}
