import {
	queryOptions,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
	adjustPosStockFn,
	claimPosEinvoiceFn,
	createPosOrderFn,
	deletePosCategoryFn,
	deletePosIngredientFn,
	deletePosItemFn,
	deletePosRegisterFn,
	getCurrentPosShiftFn,
	getPosEinvoiceProfileFn,
	getPosEinvoicesFn,
	getPosGuestTableFn,
	getPosIngredientsFn,
	getPosKitchenFn,
	getPosMenuFn,
	getPosOrdersFn,
	getPosPublicReceiptFn,
	getPosRegistersFn,
	getPosSalesReportFn,
	getPosShiftsFn,
	getPosStockMovementsFn,
	getPosTableQrCodesFn,
	issuePosEinvoiceFn,
	posEinvoiceActionFn,
	posOrderActionFn,
	posShiftActionFn,
	removePosItemImageFn,
	replacePosTableQrCodeFn,
	savePosCategoryFn,
	savePosEinvoiceProfileFn,
	savePosIngredientFn,
	savePosItemFn,
	savePosRegisterFn,
	sendPosGuestOrderFn,
	setPosItemAvailabilityFn,
	setPosItemImageFn,
	updatePosKitchenLineFn,
} from "./functions";
import type {
	PosEinvoiceAction,
	PosEinvoiceBuyer,
	PosGuestLine,
	PosIngredientInput,
	PosItemInput,
	PosKitchenLine,
	PosOrder,
	PosOrderAction,
	PosOrderInput,
	PosShiftAction,
	PosStockAdjustment,
} from "./schema";

// Screens update at once over the live connection. This is the fallback when it is down.
const LIVE_INTERVAL = 15_000;

export const posKeys = {
	all: (restaurantId: string) => ["pos", restaurantId] as const,
	menu: (restaurantId: string) => ["pos", restaurantId, "menu"] as const,
	orders: (restaurantId: string, status: PosOrder["status"], page: number) =>
		["pos", restaurantId, "orders", status, page] as const,
	kitchen: (restaurantId: string) => ["pos", restaurantId, "kitchen"] as const,
	shift: (restaurantId: string, registerId?: number) =>
		["pos", restaurantId, "shift", registerId] as const,
	registers: (restaurantId: string) =>
		["pos", restaurantId, "registers"] as const,
	ingredients: (restaurantId: string) =>
		["pos", restaurantId, "ingredients"] as const,
	movements: (restaurantId: string, id: number) =>
		["pos", restaurantId, "movements", id] as const,
	qrCodes: (restaurantId: string) => ["pos", restaurantId, "qr"] as const,
	einvoiceProfile: (restaurantId: string) =>
		["pos", restaurantId, "einvoice-profile"] as const,
	einvoices: (restaurantId: string, page: number) =>
		["pos", restaurantId, "einvoices", page] as const,
	guestTable: (token: string) => ["pos-guest", token] as const,
	receipt: (orderId: string) => ["pos-receipt", orderId] as const,
	shifts: (restaurantId: string) => ["pos", restaurantId, "shifts"] as const,
	report: (restaurantId: string, from: string, to: string) =>
		["pos", restaurantId, "report", from, to] as const,
};

export const posMenuQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.menu(restaurantId),
		queryFn: () => getPosMenuFn({ data: restaurantId }),
		staleTime: 60_000,
	});

export const posOrdersQueryOptions = (
	restaurantId: string,
	status: PosOrder["status"] = "open",
	page = 1,
) =>
	queryOptions({
		queryKey: posKeys.orders(restaurantId, status, page),
		queryFn: () => getPosOrdersFn({ data: { restaurantId, status, page } }),
		refetchInterval: status === "open" ? LIVE_INTERVAL : false,
	});

export const posKitchenQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.kitchen(restaurantId),
		queryFn: () => getPosKitchenFn({ data: restaurantId }),
		refetchInterval: LIVE_INTERVAL,
	});

export const posShiftQueryOptions = (
	restaurantId: string,
	registerId?: number,
) =>
	queryOptions({
		queryKey: posKeys.shift(restaurantId, registerId),
		queryFn: () => getCurrentPosShiftFn({ data: { restaurantId, registerId } }),
	});

export const posRegistersQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.registers(restaurantId),
		queryFn: () => getPosRegistersFn({ data: restaurantId }),
	});

export const posIngredientsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.ingredients(restaurantId),
		queryFn: () => getPosIngredientsFn({ data: restaurantId }),
	});

export const posStockMovementsQueryOptions = (
	restaurantId: string,
	id: number,
) =>
	queryOptions({
		queryKey: posKeys.movements(restaurantId, id),
		queryFn: () => getPosStockMovementsFn({ data: { restaurantId, id } }),
	});

export const posTableQrCodesQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.qrCodes(restaurantId),
		queryFn: () => getPosTableQrCodesFn({ data: restaurantId }),
	});

export const posEinvoiceProfileQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.einvoiceProfile(restaurantId),
		queryFn: () => getPosEinvoiceProfileFn({ data: restaurantId }),
	});

export const posEinvoicesQueryOptions = (restaurantId: string, page: number) =>
	queryOptions({
		queryKey: posKeys.einvoices(restaurantId, page),
		queryFn: () => getPosEinvoicesFn({ data: { restaurantId, page } }),
		refetchInterval: LIVE_INTERVAL,
	});

export const posGuestTableQueryOptions = (token: string) =>
	queryOptions({
		queryKey: posKeys.guestTable(token),
		queryFn: () => getPosGuestTableFn({ data: token }),
		refetchInterval: LIVE_INTERVAL,
		retry: false,
	});

export const posPublicReceiptQueryOptions = (orderId: string) =>
	queryOptions({
		queryKey: posKeys.receipt(orderId),
		queryFn: () => getPosPublicReceiptFn({ data: orderId }),
		retry: false,
	});

export const posShiftsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.shifts(restaurantId),
		queryFn: () => getPosShiftsFn({ data: restaurantId }),
	});

export const posSalesReportQueryOptions = (
	restaurantId: string,
	from: string,
	to: string,
) =>
	queryOptions({
		queryKey: posKeys.report(restaurantId, from, to),
		queryFn: () => getPosSalesReportFn({ data: { restaurantId, from, to } }),
	});

function usePosMutation<TVariables, TData>(
	restaurantId: string,
	mutationFn: (variables: TVariables) => Promise<TData>,
) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: posKeys.all(restaurantId) }),
		onError: (error: Error) =>
			toast.error(error.message || "Something went wrong"),
	});
}

export const useSavePosCategory = (restaurantId: string) =>
	usePosMutation(restaurantId, (values: { id?: number; name: string }) =>
		savePosCategoryFn({ data: { restaurantId, ...values } }),
	);

export const useDeletePosCategory = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		deletePosCategoryFn({ data: { restaurantId, id } }),
	);

export const useSavePosItem = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		// image: a new file, null to remove the photo, or undefined to leave it.
		async ({
			image,
			...variables
		}: {
			id?: number;
			values: PosItemInput;
			image?: File | null;
		}) => {
			const item = await savePosItemFn({
				data: { restaurantId, ...variables },
			});
			if (image) {
				const form = new FormData();
				form.set("restaurant_id", restaurantId);
				form.set("id", String(item.id));
				form.set("image", image);
				await setPosItemImageFn({ data: form });
			} else if (image === null) {
				await removePosItemImageFn({ data: { restaurantId, id: item.id } });
			}
			return item;
		},
	);

export const useSetPosItemAvailability = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id: number; is_available: boolean }) =>
			setPosItemAvailabilityFn({ data: { restaurantId, ...variables } }),
	);

export const useDeletePosItem = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		deletePosItemFn({ data: { restaurantId, id } }),
	);

export const useCreatePosOrder = (restaurantId: string) =>
	usePosMutation(restaurantId, (values: PosOrderInput) =>
		createPosOrderFn({ data: { restaurantId, values } }),
	);

export const usePosOrderAction = (restaurantId: string, orderId: string) =>
	usePosMutation(restaurantId, (action: PosOrderAction) =>
		posOrderActionFn({ data: { restaurantId, orderId, action } }),
	);

export const useUpdatePosKitchenLine = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id: number; status: PosKitchenLine["status"] }) =>
			updatePosKitchenLineFn({ data: { restaurantId, ...variables } }),
	);

export const usePosShiftAction = (restaurantId: string) =>
	usePosMutation(restaurantId, (action: PosShiftAction) =>
		posShiftActionFn({ data: { restaurantId, action } }),
	);

export const useSavePosRegister = (restaurantId: string) =>
	usePosMutation(restaurantId, (values: { id?: number; name: string }) =>
		savePosRegisterFn({ data: { restaurantId, ...values } }),
	);

export const useDeletePosRegister = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		deletePosRegisterFn({ data: { restaurantId, id } }),
	);

export const useSavePosIngredient = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id?: number; values: PosIngredientInput }) =>
			savePosIngredientFn({ data: { restaurantId, ...variables } }),
	);

export const useDeletePosIngredient = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		deletePosIngredientFn({ data: { restaurantId, id } }),
	);

export const useAdjustPosStock = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id: number; values: PosStockAdjustment }) =>
			adjustPosStockFn({ data: { restaurantId, ...variables } }),
	);

export const useReplacePosTableQrCode = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		replacePosTableQrCodeFn({ data: { restaurantId, id } }),
	);

export const useSavePosEinvoiceProfile = (restaurantId: string) =>
	usePosMutation(restaurantId, (values: Record<string, string | boolean>) =>
		savePosEinvoiceProfileFn({ data: { restaurantId, values } }),
	);

export const useIssuePosEinvoice = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { orderId: string; buyer: PosEinvoiceBuyer }) =>
			issuePosEinvoiceFn({ data: { restaurantId, ...variables } }),
	);

export const usePosEinvoiceAction = (restaurantId: string) =>
	usePosMutation(restaurantId, (action: PosEinvoiceAction) =>
		posEinvoiceActionFn({ data: { restaurantId, action } }),
	);

export const useSendPosGuestOrder = (token: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (variables: { batch: string; lines: PosGuestLine[] }) =>
			sendPosGuestOrderFn({ data: { token, ...variables } }),
		onSuccess: (table) =>
			queryClient.setQueryData(posKeys.guestTable(token), table),
		onError: (error: Error) =>
			toast.error(error.message || "Something went wrong"),
	});
};

export const useClaimPosEinvoice = (orderId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (buyer: PosEinvoiceBuyer) =>
			claimPosEinvoiceFn({ data: { orderId, buyer } }),
		onSuccess: (receipt) =>
			queryClient.setQueryData(posKeys.receipt(orderId), receipt),
		onError: (error: Error) =>
			toast.error(error.message || "Something went wrong"),
	});
};
