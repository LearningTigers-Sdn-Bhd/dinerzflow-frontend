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
	createPosPurchaseFn,
	deletePosCategoryFn,
	deletePosIngredientFn,
	deletePosItemFn,
	deletePosPromotionFn,
	deletePosRegisterFn,
	deletePosSupplierFn,
	dismissPosVoidedLineFn,
	findPosMemberFn,
	getCurrentPosShiftFn,
	getPosEinvoiceProfileFn,
	getPosEinvoicesFn,
	getPosFailedRefundsFn,
	getPosGuestPaymentFn,
	getPosGuestTableFn,
	getPosIngredientsFn,
	getPosKitchenFn,
	getPosMenuFn,
	getPosOnlinePaymentFn,
	getPosOrdersFn,
	getPosPaymentProfileFn,
	getPosPromotionsFn,
	getPosPublicReceiptFn,
	getPosPurchasesFn,
	getPosRegistersFn,
	getPosReservationsFn,
	getPosSalesReportFn,
	getPosServedLinesFn,
	getPosShiftsFn,
	getPosStockMovementsFn,
	getPosSuppliersFn,
	getPosTableQrCodesFn,
	getPosUnappliedPaymentsFn,
	importPosMenuFn,
	issuePosEinvoiceFn,
	posEinvoiceActionFn,
	posOnlinePaymentActionFn,
	posOrderActionFn,
	posPurchaseActionFn,
	posShiftActionFn,
	registerPosMemberFn,
	removePosItemImageFn,
	replacePosTableQrCodeFn,
	savePosCategoryFn,
	savePosEinvoiceProfileFn,
	savePosIngredientFn,
	savePosItemFn,
	savePosPaymentProfileFn,
	savePosPromotionFn,
	savePosRegisterFn,
	savePosSupplierFn,
	sendPosGuestOrderFn,
	setPosItemAvailabilityFn,
	setPosItemImageFn,
	startPosGuestPaymentFn,
	startPosOnlinePaymentFn,
	updatePosKitchenLineFn,
} from "./functions";
import type {
	PosCategoryInput,
	PosEinvoiceAction,
	PosEinvoiceBuyer,
	PosGuestLine,
	PosIngredientInput,
	PosItemInput,
	PosOnlinePaymentAction,
	PosOrder,
	PosOrderAction,
	PosOrderFilter,
	PosOrderInput,
	PosPromotionInput,
	PosPurchaseAction,
	PosPurchaseInput,
	PosShiftAction,
	PosStockAdjustment,
	PosSupplierInput,
} from "./schema";

// Screens update at once over the live connection. This is the fallback when it is down.
const LIVE_INTERVAL = 15_000;

export const posKeys = {
	all: (restaurantId: string) => ["pos", restaurantId] as const,
	menu: (restaurantId: string) => ["pos", restaurantId, "menu"] as const,
	promotions: (restaurantId: string) =>
		["pos", restaurantId, "promotions"] as const,
	orders: (
		restaurantId: string,
		status: PosOrder["status"],
		page: number,
		filter: PosOrderFilter,
	) => ["pos", restaurantId, "orders", status, page, filter] as const,
	kitchen: (restaurantId: string) => ["pos", restaurantId, "kitchen"] as const,
	reservations: (restaurantId: string) =>
		["pos", restaurantId, "reservations"] as const,
	served: (restaurantId: string) => ["pos", restaurantId, "served"] as const,
	shift: (restaurantId: string, registerId?: number) =>
		["pos", restaurantId, "shift", registerId] as const,
	registers: (restaurantId: string) =>
		["pos", restaurantId, "registers"] as const,
	ingredients: (restaurantId: string) =>
		["pos", restaurantId, "ingredients"] as const,
	suppliers: (restaurantId: string) =>
		["pos", restaurantId, "suppliers"] as const,
	purchases: (restaurantId: string) =>
		["pos", restaurantId, "purchases"] as const,
	movements: (restaurantId: string, id: number) =>
		["pos", restaurantId, "movements", id] as const,
	qrCodes: (restaurantId: string) => ["pos", restaurantId, "qr"] as const,
	einvoiceProfile: (restaurantId: string) =>
		["pos", restaurantId, "einvoice-profile"] as const,
	einvoices: (restaurantId: string, page: number) =>
		["pos", restaurantId, "einvoices", page] as const,
	paymentProfile: (restaurantId: string) =>
		["pos", restaurantId, "payment-profile"] as const,
	failedRefunds: (restaurantId: string) =>
		["pos", restaurantId, "failed-refunds"] as const,
	unapplied: (restaurantId: string) =>
		["pos", restaurantId, "unapplied"] as const,
	// Outside "pos", so other changes do not ask the gateway again.
	onlinePayment: (id: string) => ["pos-online-payment", id] as const,
	guestPayment: (id: string) => ["pos-guest-payment", id] as const,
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
		// Prices and menus change by themselves when a promotion starts or ends.
		refetchInterval: 60_000,
	});

export const posPromotionsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.promotions(restaurantId),
		queryFn: () => getPosPromotionsFn({ data: restaurantId }),
	});

export const posOrdersQueryOptions = (
	restaurantId: string,
	status: PosOrder["status"] = "open",
	page = 1,
	filter: PosOrderFilter = {},
) =>
	queryOptions({
		queryKey: posKeys.orders(restaurantId, status, page, filter),
		queryFn: () =>
			getPosOrdersFn({ data: { restaurantId, status, page, ...filter } }),
		refetchInterval: status === "open" ? LIVE_INTERVAL : false,
	});

export const posKitchenQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.kitchen(restaurantId),
		queryFn: () => getPosKitchenFn({ data: restaurantId }),
		refetchInterval: LIVE_INTERVAL,
	});

export const posReservationsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.reservations(restaurantId),
		queryFn: () => getPosReservationsFn({ data: restaurantId }),
		// Bookings come from other pages, which do not announce their changes to the till.
		refetchInterval: 60_000,
	});

export const posServedLinesQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.served(restaurantId),
		queryFn: () => getPosServedLinesFn({ data: restaurantId }),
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

export const posSuppliersQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.suppliers(restaurantId),
		queryFn: () => getPosSuppliersFn({ data: restaurantId }),
	});

export const posPurchasesQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.purchases(restaurantId),
		queryFn: () => getPosPurchasesFn({ data: restaurantId }),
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

const PAYMENT_CHECK_INTERVAL = 4_000;

export const posPaymentProfileQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.paymentProfile(restaurantId),
		queryFn: () => getPosPaymentProfileFn({ data: restaurantId }),
		staleTime: 60_000,
	});

export const posFailedRefundsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.failedRefunds(restaurantId),
		queryFn: () => getPosFailedRefundsFn({ data: restaurantId }),
	});

export const posUnappliedPaymentsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: posKeys.unapplied(restaurantId),
		queryFn: () => getPosUnappliedPaymentsFn({ data: restaurantId }),
	});

export const posOnlinePaymentQueryOptions = (
	restaurantId: string,
	id: string,
) =>
	queryOptions({
		queryKey: posKeys.onlinePayment(id),
		queryFn: () => getPosOnlinePaymentFn({ data: { restaurantId, id } }),
		refetchInterval: ({ state }) =>
			!state.data || state.data.status === "pending"
				? PAYMENT_CHECK_INTERVAL
				: false,
	});

export const posGuestPaymentQueryOptions = (token: string, id: string) =>
	queryOptions({
		queryKey: posKeys.guestPayment(id),
		queryFn: () => getPosGuestPaymentFn({ data: { token, id } }),
		refetchInterval: ({ state }) =>
			!state.data || state.data.status === "pending"
				? PAYMENT_CHECK_INTERVAL
				: false,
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
		// Also after an error: when only the answer got lost, staff must see that it worked before they tap again.
		onSettled: () =>
			queryClient.invalidateQueries({ queryKey: posKeys.all(restaurantId) }),
		onError: (error: Error) =>
			toast.error(error.message || "Something went wrong"),
	});
}

export const useFindPosMember = (restaurantId: string) =>
	usePosMutation(restaurantId, (phone: string) =>
		findPosMemberFn({ data: { restaurantId, phone } }),
	);

export const useRegisterPosMember = (restaurantId: string) =>
	usePosMutation(restaurantId, (values: { phone: string; name: string }) =>
		registerPosMemberFn({ data: { restaurantId, ...values } }),
	);

export const useSavePosCategory = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id?: number; values: PosCategoryInput }) =>
			savePosCategoryFn({ data: { restaurantId, ...variables } }),
	);

export const useImportPosMenu = (restaurantId: string) =>
	usePosMutation(restaurantId, (csv: string) =>
		importPosMenuFn({ data: { restaurantId, csv } }),
	);

export const useSavePosPromotion = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id?: number; values: Partial<PosPromotionInput> }) =>
			savePosPromotionFn({ data: { restaurantId, ...variables } }),
	);

export const useDeletePosPromotion = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		deletePosPromotionFn({ data: { restaurantId, id } }),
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

export const useDismissPosVoidedLine = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		dismissPosVoidedLineFn({ data: { restaurantId, id } }),
	);

export const useUpdatePosKitchenLine = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id: number; status: "sent" | "ready" | "served" }) =>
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

export const useSavePosSupplier = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(variables: { id?: number; values: PosSupplierInput }) =>
			savePosSupplierFn({ data: { restaurantId, ...variables } }),
	);

export const useDeletePosSupplier = (restaurantId: string) =>
	usePosMutation(restaurantId, (id: number) =>
		deletePosSupplierFn({ data: { restaurantId, id } }),
	);

export const useCreatePosPurchase = (restaurantId: string) =>
	usePosMutation(restaurantId, (values: PosPurchaseInput) =>
		createPosPurchaseFn({ data: { restaurantId, values } }),
	);

export const usePosPurchaseAction = (restaurantId: string) =>
	usePosMutation(restaurantId, (action: PosPurchaseAction) =>
		posPurchaseActionFn({ data: { restaurantId, action } }),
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

export const useSavePosPaymentProfile = (restaurantId: string) =>
	usePosMutation(restaurantId, (values: Record<string, string | boolean>) =>
		savePosPaymentProfileFn({ data: { restaurantId, values } }),
	);

export const useStartPosOnlinePayment = (restaurantId: string) =>
	usePosMutation(
		restaurantId,
		(values: { order_id: string; amount: string; register_id?: number }) =>
			startPosOnlinePaymentFn({ data: { restaurantId, ...values } }),
	);

export const usePosOnlinePaymentAction = (restaurantId: string) =>
	usePosMutation(restaurantId, (action: PosOnlinePaymentAction) =>
		posOnlinePaymentActionFn({ data: { restaurantId, action } }),
	);

export const useStartPosGuestPayment = (token: string) =>
	useMutation({
		mutationFn: (orderNumber: number) =>
			startPosGuestPaymentFn({ data: { token, orderNumber } }),
		onError: (error: Error) =>
			toast.error(error.message || "Something went wrong"),
	});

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
