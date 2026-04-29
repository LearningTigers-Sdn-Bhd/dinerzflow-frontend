import { createServerFn } from "@tanstack/react-start";
import { apiRequest } from "@/server/lib/api-client";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type { Voucher, VoucherFormOutput, VoucherSearch } from "./schema";

export function buildVoucherFormData(values: VoucherFormOutput): FormData {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) {
		if (key === "image") {
			if (value instanceof File) {
				formData.append("voucher[image]", value);
			} else if (value === null) {
				formData.append("voucher[image]", "");
			}
			// If it's a string (existing URL), we skip it to avoid sending a string to the backend's image attachment
		} else if (value !== undefined && value !== null) {
			formData.append(`voucher[${key}]`, String(value));
		}
	}
	return formData;
}

export const getVouchersFn = createServerFn({ method: "GET" })
	.inputValidator((d: { restaurantId: string; search: VoucherSearch }) => d)
	.handler(
		async ({ data }): Promise<{ data: Voucher[]; meta: PaginationMeta }> => {
			const searchParams = new URLSearchParams();
			searchParams.append("restaurant_id", data.restaurantId);
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined) searchParams.append(key, String(value));
			}

			const result = await apiRequest.get<Voucher[]>(
				`${getApiBaseUrl()}/api/v2/vouchers?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);

			return {
				data: result.data ?? [],
				meta: result.meta as PaginationMeta,
			};
		},
	);

export const getVoucherFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ data: Voucher }> => {
		const result = await apiRequest.get<Voucher>(
			`${getApiBaseUrl()}/api/v2/vouchers/${data.id}`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { data: result.data };
	});

export const createVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Voucher }> => {
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

		const result = await apiRequest.post<Voucher>(
			`${getApiBaseUrl()}/api/v2/vouchers`,
			{
				headers,
				body: formData,
			},
		);
		return { data: result.data };
	});

export const updateVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Voucher }> => {
		const id = formData.get("id") as string;
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

		const result = await apiRequest.patch<Voucher>(
			`${getApiBaseUrl()}/api/v2/vouchers/${id}`,
			{
				headers,
				body: formData,
			},
		);
		return { data: result.data };
	});

export const archiveVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.delete(`${getApiBaseUrl()}/api/v2/vouchers/${data.id}`, {
			headers: getAuthJsonHeaders(),
		});
		return { success: true };
	});

export const restoreVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/vouchers/bulk/lifecycle`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					ids: [data.id],
					lifecycle_state: "active",
				},
			},
		);
		return { success: true };
	});

export const forceDeleteVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		await apiRequest.post(
			`${getApiBaseUrl()}/api/v2/vouchers/${data.id}/purge`,
			{
				headers: getAuthJsonHeaders(),
			},
		);
		return { success: true };
	});

export const bulkArchiveVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/vouchers/bulk/lifecycle`,
			{
				headers: getAuthJsonHeaders(),
				json: { ids: data.ids, lifecycle_state: "archived" },
			},
		);
		return { success: true, message: "Vouchers archived" };
	});

export const bulkRestoreVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/vouchers/bulk/lifecycle`,
			{
				headers: getAuthJsonHeaders(),
				json: { ids: data.ids, lifecycle_state: "active" },
			},
		);
		return { success: true, message: "Vouchers restored" };
	});

export const bulkForceDeleteVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.post(`${getApiBaseUrl()}/api/v2/vouchers/bulk/purge`, {
			headers: getAuthJsonHeaders(),
			json: { ids: data.ids },
		});
		return { success: true, message: "Vouchers purged" };
	});

export const bulkTogglePublicVouchersFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; ids: string[]; isPublic: boolean }) => data,
	)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		await apiRequest.patch(
			`${getApiBaseUrl()}/api/v2/vouchers/bulk/visibility`,
			{
				headers: getAuthJsonHeaders(),
				json: { ids: data.ids, is_public: data.isPublic },
			},
		);
		return { success: true, message: "Visibility updated" };
	});

export type VerifyVoucherResponse = {
	success: boolean;
	message?: string;
	data: {
		public_id: string;
		code: string;
		customer: { name: string; email: string; phone: string };
		voucher: {
			name: string;
			code: string;
			voucher_type: "percentage" | "fixed" | "free_items";
			value: string;
			description: string;
		};
		restaurant: {
			public_id: string;
			name: string;
			slug: string;
		};
		available_redemptions: number;
	} | null;
};

export const verifyVoucherFn = createServerFn({ method: "GET" })
	.inputValidator((data: { query: string }) => data)
	.handler(async ({ data }): Promise<VerifyVoucherResponse> => {
		try {
			const result = await apiRequest.get<VerifyVoucherResponse["data"]>(
				`${getApiBaseUrl()}/api/v2/vouchers/verify`,
				{
					headers: getAuthJsonHeaders(),
					searchParams: {
						query: data.query,
					},
				},
			);
			return { success: true, data: result.data };
		} catch (error: unknown) {
			return {
				success: false,
				message:
					error instanceof Error ? error.message : "Failed to verify voucher",
				data: null,
			};
		}
	});

export const redeemVoucherFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			publicId?: string;
			originalPrice: number;
			finalPrice: number;
			discountedPrice: number;
		}) => data,
	)
	.handler(async ({ data }) => {
		if (!data.publicId) {
			throw new Error("publicId is required");
		}

		const result = await apiRequest.post<{ success: boolean; message: string }>(
			`${getApiBaseUrl()}/api/v2/vouchers/${data.publicId}/redemptions`,
			{
				headers: getAuthJsonHeaders(),
				json: {
					original_amount: data.originalPrice,
					final_amount: data.finalPrice,
					discounted_amount: data.discountedPrice,
				},
			},
		);
		return result.data;
	});

export const prepareVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { publicId: string }) => data)
	.handler(async ({ data }) => {
		try {
			const result = await apiRequest.post<{
				pending: boolean;
				discount_name: string;
			}>(
				`${getApiBaseUrl()}/api/v2/vouchers/${data.publicId}/redemptions/prepare`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			return {
				success: true,
				message:
					"Voucher applied to POS. Please complete the sale in Loyverse.",
				data: result.data,
			};
		} catch (error) {
			let message = "Failed to prepare POS redemption";
			if (error instanceof Error) {
				message =
					(error as Error & { errors?: { message: string }[] }).errors?.[0]
						?.message ||
					error.message ||
					message;
			}
			return {
				success: false,
				message,
				data: undefined,
			};
		}
	});

export const cancelPrepareVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { publicId: string }) => data)
	.handler(async ({ data }) => {
		try {
			const result = await apiRequest.delete<{
				message: string;
			}>(
				`${getApiBaseUrl()}/api/v2/vouchers/${data.publicId}/redemptions/prepare`,
				{
					headers: getAuthJsonHeaders(),
				},
			);

			return {
				success: true,
				message: result.data.message,
				data: result.data,
			};
		} catch (error) {
			let message = "Failed to clean up POS discount";
			if (error instanceof Error) {
				message =
					(error as Error & { errors?: { message: string }[] }).errors?.[0]
						?.message ||
					error.message ||
					message;
			}

			return {
				success: false,
				message,
				data: undefined,
			};
		}
	});

export const getPreparedVoucherStatusFn = createServerFn({ method: "GET" })
	.inputValidator((data: { publicId: string }) => data)
	.handler(async ({ data }) => {
		try {
			const result = await apiRequest.get<{
				pending: boolean;
				finalized: boolean;
				lifecycle_state: string;
				redemption: {
					original_transaction_amount: number;
					final_transaction_amount: number;
					discounted_transaction_amount: number;
				} | null;
				pos_metadata: {
					prepared_at?: string;
					finalized_at?: string;
					loyverse_receipt_id?: string;
					source?: string;
				};
			}>(
				`${getApiBaseUrl()}/api/v2/vouchers/${data.publicId}/redemptions/prepare`,
				{
					headers: getAuthJsonHeaders(),
				},
			);

			return {
				success: true,
				data: result.data,
			};
		} catch (error) {
			return {
				success: false,
				message:
					error instanceof Error
						? error.message
						: "Failed to fetch prepared voucher status",
				data: null,
			};
		}
	});

export const getVoucherOwnershipFn = createServerFn({ method: "GET" })
	.inputValidator(
		(data: { restaurantId: string; voucherIds: string[] }) => data,
	)
	.handler(
		async ({
			data,
		}): Promise<{
			success: boolean;
			data: { ownership: Record<string, string[]> };
		}> => {
			const params = new URLSearchParams();
			params.append("restaurant_id", data.restaurantId);
			for (const id of data.voucherIds) {
				params.append("voucher_ids[]", id);
			}
			const result = await apiRequest.get<{
				ownership: Record<string, string[]>;
			}>(`${getApiBaseUrl()}/api/v2/vouchers/ownership-checks?${params}`, {
				headers: getAuthJsonHeaders(),
			});
			return { success: true, data: result.data };
		},
	);

export const distributeVoucherToAllFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string; id: string }) => d)
	.handler(
		async (): Promise<{
			success: boolean;
			message: string;
		}> => {
			// Keep V1 for now as V2 distribution requires explicit IDs
			return {
				success: false,
				message: "Migrate to explicit distributions or preserve V1",
			};
		},
	);

export const distributeVoucherToCustomersFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			restaurantId: string;
			voucher_ids: string[];
			customer_ids: string[];
		}) => data,
	)
	.handler(
		async ({
			data,
		}): Promise<{
			success: boolean;
			message: string;
		}> => {
			await apiRequest.post<Record<string, unknown>>(
				`${getApiBaseUrl()}/api/v2/vouchers/distributions`,
				{
					headers: getAuthJsonHeaders(),
					json: {
						restaurant_id: data.restaurantId,
						voucher_ids: data.voucher_ids,
						customer_ids: data.customer_ids,
					},
				},
			);
			return { success: true, message: "Vouchers distributed" };
		},
	);

export const distributeAllVouchersToAllFn = createServerFn({ method: "POST" })
	.inputValidator((d: { restaurantId: string }) => d)
	.handler(
		async (): Promise<{
			success: boolean;
			message: string;
		}> => {
			// Keep V1 for now
			return {
				success: false,
				message: "Migrate to explicit distributions or preserve V1",
			};
		},
	);
