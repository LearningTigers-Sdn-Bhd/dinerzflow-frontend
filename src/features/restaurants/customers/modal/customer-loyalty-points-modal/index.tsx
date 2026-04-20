import { useQuery } from "@tanstack/react-query";
import { Gem, Loader2 } from "lucide-react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import {
	type Customer,
	customerLoyaltyPointsQueryOptions,
} from "@/server/api/customers";
import {
	CustomerLoyaltyPointsModalProvider,
	useCustomerLoyaltyPointsModal,
} from "./context";
import { numberFormatter } from "./lib";
import { CustomerLoyaltyPointsStatsCard } from "./stats-card";
import { CustomerLoyaltyPointsTable } from "./table";

interface CustomerLoyaltyPointsModalPayload {
	restaurantId: string;
	customer: Customer;
}

function CustomerLoyaltyPointsModalContent() {
	const { summary } = useCustomerLoyaltyPointsModal();

	return (
		<div className="flex-1 overflow-y-auto px-8 py-8">
			<div className="mx-auto w-full max-w-7xl space-y-6">
				<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
					<CustomerLoyaltyPointsStatsCard
						title="Current Points"
						value={numberFormatter.format(summary.current_points)}
						icon={Gem}
						valueClassName="font-bold text-3xl text-primary"
					/>
					<CustomerLoyaltyPointsStatsCard
						title="Lifetime Earned"
						value={numberFormatter.format(summary.lifetime_earned_points)}
					/>
					<CustomerLoyaltyPointsStatsCard
						title="Lifetime Redeemed"
						value={numberFormatter.format(summary.lifetime_redeemed_points)}
					/>
					<CustomerLoyaltyPointsStatsCard
						title="Lifetime Expired"
						value={numberFormatter.format(summary.lifetime_expired_points)}
					/>
				</div>

				<CustomerLoyaltyPointsTable />
			</div>
		</div>
	);
}

export function CustomerLoyaltyPointsModal({
	payload: { restaurantId, customer },
	close,
}: ModalContentProps<CustomerLoyaltyPointsModalPayload>) {
	const { data, isLoading, error } = useQuery(
		customerLoyaltyPointsQueryOptions(restaurantId, customer.public_id),
	);

	if (isLoading) {
		return (
			<div className="flex h-48 items-center justify-center">
				<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
			</div>
		);
	}

	if (error || !data || !data.data) {
		return (
			<div className="flex h-48 flex-col items-center justify-center gap-2 text-destructive">
				<p className="font-medium text-sm">Failed to load loyalty points</p>
				<Button variant="outline" size="sm" onClick={close}>
					Close
				</Button>
			</div>
		);
	}

	return (
		<CustomerLoyaltyPointsModalProvider
			value={{
				customer,
				summary: data.data.summary,
				transactions: data.data.transactions,
			}}
		>
			<CustomerLoyaltyPointsModalContent />
		</CustomerLoyaltyPointsModalProvider>
	);
}
