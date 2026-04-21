import type { ReactNode } from "react";
import { createFeatureContext } from "@/lib/create-feature-context";
import type { Customer, CustomerLoyaltyPoints } from "@/server/api/customers";

type CustomerLoyaltyPointsModalContextValue = {
	customer: Customer;
	summary: CustomerLoyaltyPoints["summary"];
	transactions: CustomerLoyaltyPoints["transactions"];
};

const [
	useCustomerLoyaltyPointsModal,
	CustomerLoyaltyPointsModalContextProvider,
] = createFeatureContext<CustomerLoyaltyPointsModalContextValue>(
	"CustomerLoyaltyPointsModal",
);

export function CustomerLoyaltyPointsModalProvider({
	value,
	children,
}: {
	value: CustomerLoyaltyPointsModalContextValue;
	children: ReactNode;
}) {
	return (
		<CustomerLoyaltyPointsModalContextProvider value={value}>
			{children}
		</CustomerLoyaltyPointsModalContextProvider>
	);
}

export { useCustomerLoyaltyPointsModal };
