import type { ModalContentProps } from "@/components/modal/modal-provider";
import { cn } from "@/lib/utils";
import type { Voucher } from "@/server/api/vouchers/schema";
import { DistributeVoucherFooter } from "./components/distribute-voucher-footer";
import { StepConfirmDistribution } from "./components/step-confirm-distribution";
import { DistributeVoucherStepIndicator } from "./components/step-indicator";
import { StepSelectCustomers } from "./components/step-select-customers";
import { StepSelectVouchers } from "./components/step-select-vouchers";
import { useDistributeVoucherFlow } from "./hooks/use-distribute-voucher-flow";
import { DistributeVoucherStoreProvider } from "./store/distribute-voucher-store-provider";

interface DistributeVoucherFormPayload {
	restaurantId: string;
	initialVouchers?: Voucher[];
}

export function DistributeVoucherForm({
	payload,
	close,
}: ModalContentProps<DistributeVoucherFormPayload>) {
	const { restaurantId, initialVouchers } = payload;

	return (
		<DistributeVoucherStoreProvider initialVouchers={initialVouchers}>
			<DistributeVoucherFormContent restaurantId={restaurantId} close={close} />
		</DistributeVoucherStoreProvider>
	);
}

function DistributeVoucherFormContent({
	restaurantId,
	close,
}: {
	restaurantId: string;
	close: () => void;
}) {
	const {
		state,
		derived,
		actions: {
			setStep,
			clearVouchers,
			clearCustomers,
			handleVoucherSelectionChange,
			handleCustomerSelectionChange,
			handleToggleCell,
			handleDistribute,
			formatSummaryParts,
		},
	} = useDistributeVoucherFlow({
		restaurantId,
		onSuccessClose: close,
	});

	return (
		<div className="flex flex-col h-full min-h-0">
			<DistributeVoucherStepIndicator step={state.step} />

			{/* Scrollable body */}
			<div className="flex-1 overflow-y-auto pb-0">
				<div className="container mx-auto max-w-7xl">
					<div className={cn(state.step !== 1 && "hidden")}>
						<StepSelectVouchers
							restaurantId={restaurantId}
							selectedVouchers={state.selectedVouchers}
							voucherCount={derived.voucherCount}
							onSelectionChange={handleVoucherSelectionChange}
						/>
					</div>

					<div className={cn(state.step !== 2 && "hidden")}>
						<StepSelectCustomers
							restaurantId={restaurantId}
							selectedCustomers={state.selectedCustomers}
							ownershipMap={derived.ownershipMap}
							selectedVouchersCount={derived.voucherCount}
							customerCount={derived.customerCount}
							onSelectionChange={handleCustomerSelectionChange}
						/>
					</div>

					{state.step === 3 ? (
						<StepConfirmDistribution
							voucherCount={derived.voucherCount}
							customerCount={derived.customerCount}
							voucherScenarioSummary={derived.voucherScenarioSummary}
							formatSummaryParts={formatSummaryParts}
							selectedCustomerList={derived.selectedCustomerList}
							selectedVoucherList={derived.selectedVoucherList}
							confirmationMatrix={derived.confirmationMatrix}
							onToggleCell={handleToggleCell}
						/>
					) : null}
				</div>
			</div>

			<DistributeVoucherFooter
				step={state.step}
				voucherCount={derived.voucherCount}
				customerCount={derived.customerCount}
				isSubmitting={state.isSubmitting}
				onClose={close}
				onStepChange={setStep}
				onClearVouchers={clearVouchers}
				onClearCustomers={clearCustomers}
				onConfirm={handleDistribute}
			/>
		</div>
	);
}
