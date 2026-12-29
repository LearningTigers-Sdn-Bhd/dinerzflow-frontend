import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import {
	getApiBaseUrl,
	getAuthJsonHeaders,
	getJsonHeaders,
} from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type {
	PosCategory,
	PosEinvoice,
	PosEinvoiceAction,
	PosEinvoiceBuyer,
	PosEinvoiceProfile,
	PosGuestLine,
	PosGuestTable,
	PosIngredient,
	PosIngredientInput,
	PosItem,
	PosItemInput,
	PosKitchenLine,
	PosOrder,
	PosOrderAction,
	PosOrderInput,
	PosPublicReceipt,
	PosRegister,
	PosSalesReport,
	PosShift,
	PosShiftAction,
	PosStockAdjustment,
	PosStockMovement,
	PosTableQrCode,
} from "./schema";

const url = (path: string) => `${getApiBaseUrl()}/api/v2/pos/${path}`;

async function read<T>(
	path: string,
	restaurantId: string,
	params: Record<string, string> = {},
) {
	return apiRequest.get<T>(url(path), {
		headers: getAuthJsonHeaders(),
		searchParams: { restaurant_id: restaurantId, ...params },
	});
}

async function write<T>(
	method: "POST" | "PUT" | "PATCH" | "DELETE",
	path: string,
	restaurantId: string,
	body: Record<string, unknown> = {},
) {
	const result = await apiRequest<T>(url(path), {
		method,
		headers: getAuthJsonHeaders(),
		json: { ...body, restaurant_id: restaurantId },
	});
	return result.data;
}

// Menu
export const getPosMenuFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data }): Promise<PosCategory[]> =>
			(await read<PosCategory[]>("categories", data)).data ?? [],
	);

export const savePosCategoryFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id?: number; name: string }) => d)
	.handler(
		async ({ data: { restaurantId, id, name } }): Promise<PosCategory> =>
			id
				? write("PATCH", `categories/${id}`, restaurantId, { name })
				: write("POST", "categories", restaurantId, { name }),
	);

export const deletePosCategoryFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(async ({ data }): Promise<void> => {
		await write("DELETE", `categories/${data.id}`, data.restaurantId);
	});

export const savePosItemFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id?: number; values: PosItemInput }) => d,
	)
	.handler(
		async ({ data: { restaurantId, id, values } }): Promise<PosItem> =>
			id
				? write("PATCH", `items/${id}`, restaurantId, values)
				: write("POST", "items", restaurantId, values),
	);

export const setPosItemAvailabilityFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id: number; is_available: boolean }) => d,
	)
	.handler(
		async ({ data }): Promise<PosItem> =>
			write("PATCH", `items/${data.id}/availability`, data.restaurantId, {
				is_available: data.is_available,
			}),
	);

export const deletePosItemFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(async ({ data }): Promise<void> => {
		await write("DELETE", `items/${data.id}`, data.restaurantId);
	});

// Orders
export const getPosOrdersFn = createServerFn({ method: "GET" })
	.inputValidator(
		(d: { restaurantId: string; status: PosOrder["status"]; page: number }) =>
			d,
	)
	.handler(
		async ({ data }): Promise<{ data: PosOrder[]; meta?: PaginationMeta }> => {
			const result = await read<PosOrder[]>("orders", data.restaurantId, {
				status: data.status,
				page: String(data.page),
			});
			return { data: result.data ?? [], meta: result.meta };
		},
	);

export const createPosOrderFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; values: PosOrderInput }) => d)
	.handler(
		async ({ data }): Promise<PosOrder> =>
			write("POST", "orders", data.restaurantId, data.values),
	);

// Every action returns the updated order, except split, which returns the new bill.
export const posOrderActionFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; orderId: string; action: PosOrderAction }) => d,
	)
	.handler(async ({ data }): Promise<PosOrder> => {
		const { type, ...body } = data.action;
		const send = (
			method: "POST" | "PUT" | "PATCH" | "DELETE",
			path: string,
		): Promise<PosOrder> =>
			write(method, `orders/${data.orderId}${path}`, data.restaurantId, body);

		switch (data.action.type) {
			case "add_line":
				return send("POST", "/lines");
			case "update_line":
				return send("PATCH", `/lines/${data.action.line_id}`);
			case "remove_line":
				return send("DELETE", `/lines/${data.action.line_id}`);
			case "move":
				return send("PATCH", "");
			case "discount":
			case "voucher":
				return send("PUT", "/discount");
			case "remove_discount":
				return send("DELETE", "/discount");
			case "pay":
				return send("POST", "/payments");
			case "refund":
				return send("POST", "/refunds");
			case "fire":
			case "split":
			case "void":
				return send("POST", `/${type}`);
		}
	});

// Kitchen
export const getPosKitchenFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data }): Promise<PosKitchenLine[]> =>
			(await read<PosKitchenLine[]>("kitchen-lines", data)).data ?? [],
	);

export const updatePosKitchenLineFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: {
			restaurantId: string;
			id: number;
			status: PosKitchenLine["status"];
		}) => d,
	)
	.handler(
		async ({ data }): Promise<PosKitchenLine> =>
			write("PATCH", `kitchen-lines/${data.id}`, data.restaurantId, {
				status: data.status,
			}),
	);

// Shifts
export const getCurrentPosShiftFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; registerId?: number }) => d)
	.handler(
		async ({ data: { restaurantId, registerId } }): Promise<PosShift | null> =>
			(
				await read<PosShift | null>(
					"shifts/current",
					restaurantId,
					registerId ? { register_id: String(registerId) } : {},
				)
			).data ?? null,
	);

export const getPosShiftsFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data }): Promise<PosShift[]> =>
			(await read<PosShift[]>("shifts", data)).data ?? [],
	);

export const posShiftActionFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; action: PosShiftAction }) => d)
	.handler(async ({ data: { restaurantId, action } }): Promise<PosShift> => {
		switch (action.type) {
			case "open":
				return write("POST", "shifts", restaurantId, {
					opening_cash: action.opening_cash,
					register_id: action.register_id,
				});
			case "close":
				return write("POST", `shifts/${action.shift_id}/close`, restaurantId, {
					counted_cash: action.counted_cash,
					closing_note: action.closing_note,
				});
			case "movement":
				return write(
					"POST",
					`shifts/${action.shift_id}/movements`,
					restaurantId,
					{ kind: action.kind, amount: action.amount, reason: action.reason },
				);
		}
	});

// Reports
export const getPosSalesReportFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; from: string; to: string }) => d)
	.handler(
		async ({ data }): Promise<PosSalesReport> =>
			(
				await read<PosSalesReport>("reports/sales", data.restaurantId, {
					from: data.from,
					to: data.to,
				})
			).data,
	);

// Dish photos
export const setPosItemImageFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: form }): Promise<void> => {
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();
		await apiRequest.put(url(`items/${Number(form.get("id"))}/image`), {
			headers,
			body: form,
		});
	});

export const removePosItemImageFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(async ({ data }): Promise<void> => {
		await write("DELETE", `items/${data.id}/image`, data.restaurantId);
	});

// Tills
export const getPosRegistersFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data }): Promise<PosRegister[]> =>
			(await read<PosRegister[]>("registers", data)).data ?? [],
	);

export const savePosRegisterFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id?: number; name: string }) => d)
	.handler(
		async ({ data: { restaurantId, id, name } }): Promise<PosRegister> =>
			id
				? write("PATCH", `registers/${id}`, restaurantId, { name })
				: write("POST", "registers", restaurantId, { name }),
	);

export const deletePosRegisterFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(async ({ data }): Promise<void> => {
		await write("DELETE", `registers/${data.id}`, data.restaurantId);
	});

// Stock
export const getPosIngredientsFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data }): Promise<PosIngredient[]> =>
			(await read<PosIngredient[]>("ingredients", data)).data ?? [],
	);

export const savePosIngredientFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id?: number; values: PosIngredientInput }) => d,
	)
	.handler(
		async ({ data: { restaurantId, id, values } }): Promise<PosIngredient> =>
			id
				? write("PATCH", `ingredients/${id}`, restaurantId, values)
				: write("POST", "ingredients", restaurantId, values),
	);

export const deletePosIngredientFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(async ({ data }): Promise<void> => {
		await write("DELETE", `ingredients/${data.id}`, data.restaurantId);
	});

export const getPosStockMovementsFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(
		async ({ data }): Promise<PosStockMovement[]> =>
			(
				await read<PosStockMovement[]>(
					`ingredients/${data.id}/movements`,
					data.restaurantId,
				)
			).data ?? [],
	);

export const adjustPosStockFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; id: number; values: PosStockAdjustment }) => d,
	)
	.handler(
		async ({ data }): Promise<PosIngredient> =>
			write(
				"POST",
				`ingredients/${data.id}/movements`,
				data.restaurantId,
				data.values,
			),
	);

// Table QR codes
export const getPosTableQrCodesFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data }): Promise<PosTableQrCode[]> =>
			(await read<PosTableQrCode[]>("table-qr-codes", data)).data ?? [],
	);

export const replacePosTableQrCodeFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: number }) => d)
	.handler(
		async ({ data }): Promise<PosTableQrCode> =>
			write("PATCH", `table-qr-codes/${data.id}`, data.restaurantId),
	);

// Live updates. The browser cannot read the login cookie, so it connects with a one minute ticket.
export const getPosLiveUrlFn = createServerFn({ method: "POST" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(async ({ data }): Promise<string> => {
		const { ticket } = await write<{ ticket: string }>(
			"POST",
			"live-ticket",
			data,
		);
		return `${getApiBaseUrl().replace(/^http/, "ws")}/cable?ticket=${encodeURIComponent(ticket)}`;
	});

// E-invoices
export const getPosEinvoiceProfileFn = createServerFn({ method: "GET" })
	.inputValidator((restaurantId: string) => restaurantId)
	.handler(
		async ({ data }): Promise<PosEinvoiceProfile> =>
			(await read<PosEinvoiceProfile>("einvoice-profile", data)).data,
	);

export const savePosEinvoiceProfileFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; values: Record<string, string | boolean> }) =>
			d,
	)
	.handler(
		async ({ data }): Promise<PosEinvoiceProfile> =>
			write("PATCH", "einvoice-profile", data.restaurantId, data.values),
	);

export const getPosEinvoicesFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; page: number }) => d)
	.handler(
		async ({
			data,
		}): Promise<{
			data: PosEinvoice[];
			meta?: PaginationMeta;
		}> => {
			const result = await read<PosEinvoice[]>("einvoices", data.restaurantId, {
				page: String(data.page),
			});
			return { data: result.data ?? [], meta: result.meta };
		},
	);

export const issuePosEinvoiceFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { restaurantId: string; orderId: string; buyer: PosEinvoiceBuyer }) =>
			d,
	)
	.handler(
		async ({ data }): Promise<PosEinvoice> =>
			write("POST", "einvoices", data.restaurantId, {
				order_id: data.orderId,
				buyer: data.buyer,
			}),
	);

export const posEinvoiceActionFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; action: PosEinvoiceAction }) => d)
	.handler(async ({ data: { restaurantId, action } }): Promise<void> => {
		if (action.type === "consolidate") {
			await write("POST", "einvoices/consolidate", restaurantId, {
				month: action.month,
			});
			return;
		}
		await write(
			"POST",
			`einvoices/${action.id}/${action.type}`,
			restaurantId,
			action.type === "cancel" ? { reason: action.reason } : {},
		);
	});

// Pages for diners, without a login
const publicUrl = (path: string) =>
	`${getApiBaseUrl()}/api/v2/public/pos/${path}`;

export const getPosGuestTableFn = createServerFn({ method: "GET" })
	.inputValidator((token: string) => token)
	.handler(
		async ({ data }): Promise<PosGuestTable> =>
			(
				await apiRequest.get<PosGuestTable>(
					publicUrl(`tables/${encodeURIComponent(data)}`),
					{ headers: getJsonHeaders() },
				)
			).data,
	);

export const sendPosGuestOrderFn = createServerFn({ method: "POST" })
	.inputValidator(
		(d: { token: string; batch: string; lines: PosGuestLine[] }) => d,
	)
	.handler(
		async ({ data: { token, batch, lines } }): Promise<PosGuestTable> =>
			(
				await apiRequest.post<PosGuestTable>(
					publicUrl(`tables/${encodeURIComponent(token)}/orders`),
					{ headers: getJsonHeaders(), json: { batch, lines } },
				)
			).data,
	);

export const getPosPublicReceiptFn = createServerFn({ method: "GET" })
	.inputValidator((orderId: string) => orderId)
	.handler(
		async ({ data }): Promise<PosPublicReceipt> =>
			(
				await apiRequest.get<PosPublicReceipt>(
					publicUrl(`receipts/${encodeURIComponent(data)}`),
					{ headers: getJsonHeaders() },
				)
			).data,
	);

export const claimPosEinvoiceFn = createServerFn({ method: "POST" })
	.inputValidator((d: { orderId: string; buyer: PosEinvoiceBuyer }) => d)
	.handler(
		async ({ data }): Promise<PosPublicReceipt> =>
			(
				await apiRequest.post<PosPublicReceipt>(
					publicUrl(`receipts/${encodeURIComponent(data.orderId)}/einvoice`),
					{ headers: getJsonHeaders(), json: { buyer: data.buyer } },
				)
			).data,
	);
