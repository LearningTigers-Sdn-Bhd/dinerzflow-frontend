import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
	type CustomerSyncType,
	healthCheckFn,
	syncCustomersFn,
	type UpdatePosConfig,
	updatePosConfigFn,
} from "@/server/api/pos-integrations";
import { usePosSyncStore } from "../store";

export function usePosConfigMutation(restaurantId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (config: UpdatePosConfig) =>
			updatePosConfigFn({ data: { restaurantId, config } }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["restaurants", restaurantId, "pos-integrations", "config"],
			});
			toast.success("POS configuration updated and verified successfully.");
		},
		onError: (error) => {
			const message =
				error instanceof Error
					? error.message
					: "Failed to update POS configuration.";
			toast.error(message);
		},
	});
}

export function useHealthCheck(restaurantId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => healthCheckFn({ data: restaurantId }),
		onSuccess: (data) => {
			if (data.is_connected) {
				toast.success(data.message);
			} else {
				toast.error(data.message);
			}
			queryClient.invalidateQueries({
				queryKey: ["restaurants", restaurantId, "pos-integrations", "config"],
			});
		},
		onError: (error) => {
			const message =
				error instanceof Error ? error.message : "Health check failed.";
			toast.error(message);
			queryClient.invalidateQueries({
				queryKey: ["restaurants", restaurantId, "pos-integrations", "config"],
			});
		},
	});
}

export function useSyncCustomers(restaurantId: string) {
	const { setSyncing, setSyncResult } = usePosSyncStore();

	return useMutation({
		mutationFn: (type: CustomerSyncType) =>
			syncCustomersFn({ data: { restaurantId, type } }),
		onMutate: () => {
			setSyncing(true);
			setSyncResult(null);
		},
		onSuccess: (data) => {
			setSyncResult("success");
			toast.success(data.message);
		},
		onError: (error) => {
			setSyncResult("error");
			const message =
				error instanceof Error ? error.message : "Failed to trigger sync.";
			toast.error(message);
		},
		onSettled: () => {
			setSyncing(false);
		},
	});
}
