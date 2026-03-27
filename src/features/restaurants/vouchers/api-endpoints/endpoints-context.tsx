import { createFeatureContext } from "@/lib/create-feature-context";

export type VoucherEndpointsActionsContextValue = {
	openDetails: (slug: string) => void;
};

export const [useVoucherEndpointsActions, VoucherEndpointsActionsProvider] =
	createFeatureContext<VoucherEndpointsActionsContextValue>(
		"VoucherEndpointsActions",
	);
