import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";
import type { Customer } from "@/server/api/customers/schema";
import {
	distributeVoucherToCustomersFn,
	getVoucherOwnershipFn,
	vouchersKeys,
} from "@/server/api/vouchers";
import type { Voucher } from "@/server/api/vouchers/schema";
import type { VoucherScenarioSummary } from "../models";
import { useDistributeVoucherStore } from "../store/distribute-voucher-store-provider";
import {
	buildDistributionMatrix,
	buildVoucherDistributionCountsById,
	type DistributionCell,
	getVoucherRemaining,
	getVoucherSendingCount,
	type ManualSelectionMap,
} from "../utils/distribution-allocation";
import {
	buildVoucherScenarioDetailParts,
	joinWithAnd,
} from "../utils/distribution-copy";

function pruneManualSelections(
	current: ManualSelectionMap,
	nextCustomerIds: Set<string>,
	nextVoucherIds: Set<string>,
) {
	const pruned: ManualSelectionMap = new Map();
	for (const [key, value] of current.entries()) {
		const [customerId, voucherId] = key.split("::");
		if (!customerId || !voucherId) continue;
		if (!nextCustomerIds.has(customerId)) continue;
		if (!nextVoucherIds.has(voucherId)) continue;
		pruned.set(key, value);
	}
	return pruned;
}

export function useDistributeVoucherFlow({
	restaurantId,
	onSuccessClose,
}: {
	restaurantId: string;
	onSuccessClose: () => void;
}) {
	const queryClient = useQueryClient();
	const step = useDistributeVoucherStore((state) => state.step);
	const isSubmitting = useDistributeVoucherStore((state) => state.isSubmitting);
	const selectedVouchers = useDistributeVoucherStore(
		(state) => state.selectedVouchers,
	);
	const selectedCustomers = useDistributeVoucherStore(
		(state) => state.selectedCustomers,
	);
	const manualSelections = useDistributeVoucherStore(
		(state) => state.manualSelections,
	);
	const ownershipMap = useDistributeVoucherStore((state) => state.ownershipMap);

	const setStep = useDistributeVoucherStore((state) => state.setStep);
	const setSubmitting = useDistributeVoucherStore(
		(state) => state.setSubmitting,
	);
	const setSelectedVouchers = useDistributeVoucherStore(
		(state) => state.setSelectedVouchers,
	);
	const setSelectedCustomers = useDistributeVoucherStore(
		(state) => state.setSelectedCustomers,
	);
	const setManualSelections = useDistributeVoucherStore(
		(state) => state.setManualSelections,
	);
	const setOwnershipMap = useDistributeVoucherStore(
		(state) => state.setOwnershipMap,
	);
	const clearVouchers = useDistributeVoucherStore(
		(state) => state.clearVouchers,
	);
	const clearCustomers = useDistributeVoucherStore(
		(state) => state.clearCustomers,
	);

	const selectedVoucherIds = useMemo(
		() => [...selectedVouchers.keys()].sort(),
		[selectedVouchers],
	);

	const ownershipQuery = useQuery({
		queryKey: ["voucher-ownership", restaurantId, selectedVoucherIds],
		queryFn: () =>
			getVoucherOwnershipFn({
				data: { restaurantId, voucherIds: selectedVoucherIds },
			}),
		enabled: selectedVoucherIds.length > 0,
		staleTime: 30_000,
	});

	useEffect(() => {
		const raw = ownershipQuery.data?.data?.ownership;
		if (!raw) {
			setOwnershipMap(new Map());
			return;
		}

		setOwnershipMap(new Map(Object.entries(raw)));
	}, [ownershipQuery.data, setOwnershipMap]);

	const selectedVoucherList = useMemo(
		() => [...selectedVouchers.values()],
		[selectedVouchers],
	);
	const selectedCustomerList = useMemo(
		() => [...selectedCustomers.values()],
		[selectedCustomers],
	);

	const confirmationMatrix = useMemo(
		() =>
			buildDistributionMatrix({
				customers: selectedCustomerList,
				vouchers: selectedVoucherList,
				ownershipMap,
				manualSelections,
			}),
		[selectedCustomerList, selectedVoucherList, ownershipMap, manualSelections],
	);

	const voucherScenarioSummary = useMemo<VoucherScenarioSummary[]>(() => {
		const countsByVoucherId =
			buildVoucherDistributionCountsById(confirmationMatrix);

		return selectedVoucherList.map((voucher) => {
			const counts = countsByVoucherId.get(voucher.public_id) ?? {
				sendingCount: 0,
				skippedCount: 0,
				reminderCount: 0,
			};

			return {
				voucher,
				sendingCount: counts.sendingCount,
				skippedCount: counts.skippedCount,
				reminderCount: counts.reminderCount,
				detailParts: buildVoucherScenarioDetailParts({
					sendingCount: counts.sendingCount,
					skippedCount: counts.skippedCount,
					reminderCount: counts.reminderCount,
				}),
			};
		});
	}, [selectedVoucherList, confirmationMatrix]);

	const handleVoucherSelectionChange = useCallback(
		(updated: Map<string, Voucher>) => {
			setSelectedVouchers(updated);
			setManualSelections(
				pruneManualSelections(
					manualSelections,
					new Set(selectedCustomers.keys()),
					new Set(updated.keys()),
				),
			);
		},
		[
			manualSelections,
			selectedCustomers,
			setManualSelections,
			setSelectedVouchers,
		],
	);

	const handleCustomerSelectionChange = useCallback(
		(updated: Map<string, Customer>) => {
			setSelectedCustomers(updated);
			setManualSelections(
				pruneManualSelections(
					manualSelections,
					new Set(updated.keys()),
					new Set(selectedVouchers.keys()),
				),
			);
		},
		[
			manualSelections,
			selectedVouchers,
			setManualSelections,
			setSelectedCustomers,
		],
	);

	const handleToggleCell = useCallback(
		(cell: DistributionCell, checked: boolean) => {
			if (cell.locked || cell.disabled) return;

			const nextManualSelections = new Map(manualSelections);
			for (const cells of confirmationMatrix.values()) {
				for (const entry of cells) {
					if (entry.voucher.public_id !== cell.voucher.public_id) continue;
					if (entry.locked || entry.disabled) continue;
					nextManualSelections.set(entry.key, entry.checked);
				}
			}

			if (!checked) {
				nextManualSelections.set(cell.key, false);
				setManualSelections(nextManualSelections);
				return;
			}

			if (cell.voucher.is_limited) {
				const remaining = getVoucherRemaining(cell.voucher);
				const currentlySending = getVoucherSendingCount(
					confirmationMatrix,
					cell.voucher.public_id,
					cell.customer.public_id,
				);

				if (currentlySending >= remaining) {
					const slotLabel = remaining === 1 ? "slot" : "slots";
					toast.error(
						`"${cell.voucher.name}" only has ${remaining} ${slotLabel} available`,
					);
					return;
				}
			}

			nextManualSelections.set(cell.key, true);
			setManualSelections(nextManualSelections);
		},
		[confirmationMatrix, manualSelections, setManualSelections],
	);

	const handleDistribute = useCallback(async () => {
		setSubmitting(true);
		try {
			const result = await distributeVoucherToCustomersFn({
				data: {
					restaurantId,
					voucher_ids: [...selectedVouchers.keys()],
					customer_ids: [...selectedCustomers.keys()],
				},
			});

			if (result.success) {
				queryClient.invalidateQueries({
					queryKey: ["customers", "vouchers", restaurantId],
				});
				queryClient.invalidateQueries({
					queryKey: vouchersKeys.lists(restaurantId),
				});
				queryClient.invalidateQueries({
					queryKey: ["voucher-ownership", restaurantId],
				});
				onSuccessClose();
				toast.success(result.message || "Vouchers distributed successfully");
			} else {
				toast.error(result.message || "Failed to distribute vouchers");
			}
		} catch {
			toast.error("An unexpected error occurred");
		} finally {
			setSubmitting(false);
		}
	}, [
		onSuccessClose,
		queryClient,
		restaurantId,
		setSubmitting,
		selectedCustomers,
		selectedVouchers,
	]);

	const voucherCount = selectedVouchers.size;
	const customerCount = selectedCustomers.size;

	return {
		state: {
			step,
			isSubmitting,
			selectedVouchers,
			selectedCustomers,
		},
		derived: {
			voucherCount,
			customerCount,
			selectedVoucherList,
			selectedCustomerList,
			ownershipMap,
			confirmationMatrix,
			voucherScenarioSummary,
			canProceedFromStep1: voucherCount > 0,
			canProceedFromStep2: customerCount > 0,
		},
		actions: {
			setStep,
			clearVouchers,
			clearCustomers,
			handleVoucherSelectionChange,
			handleCustomerSelectionChange,
			handleToggleCell,
			handleDistribute,
			formatSummaryParts: joinWithAnd,
		},
	};
}
