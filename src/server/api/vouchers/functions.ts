import { createServerFn } from "@tanstack/react-start";
import { HTTPError } from "ky";
import ky from "@/server/lib/ky";
import { getApiBaseUrl, getAuthJsonHeaders } from "@/server/lib/server-request";
import type { PaginationMeta } from "@/server/lib/types";
import type { Voucher, VoucherFormOutput, VoucherSearch } from "./schema";

type VouchersIndexRawResponse = {
	success?: boolean;
	data: Voucher[];
	meta?: {
		current_page?: number;
		total_pages?: number;
		total_count?: number;
		per_page?: number;
		page?: number;
		totalPages?: number;
		total?: number;
		limit?: number;
	};
};

function normalizePaginationMeta(
	meta: VouchersIndexRawResponse["meta"],
): PaginationMeta {
	return {
		page: meta?.current_page ?? meta?.page ?? 1,
		totalPages: meta?.total_pages ?? meta?.totalPages ?? 1,
		total: meta?.total_count ?? meta?.total ?? 0,
		limit: meta?.per_page ?? meta?.limit ?? 10,
	};
}

function getHttpErrorMessage(error: HTTPError, fallback: string): string {
	const data = error.data as { message?: string } | undefined;
	return typeof data?.message === "string" ? data.message : fallback;
}

export function buildVoucherFormData(values: VoucherFormOutput): FormData {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) {
		if (key === "image") {
			if (value instanceof File) {
				formData.append("voucher[image]", value);
			} else if (value === null) {
				// Send a special value or just let the backend handle it if needed.
				// For now, if we want to support deletion, we might need a separate field
				// but let's see if sending an empty string works for Active Storage.
				// Actually, many Rails setups use a virtual attribute like 'remove_image'.
				formData.append("voucher[image]", "");
			}
			// If it's a string (URL), we skip it so we don't overwrite with a string.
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
			for (const [key, value] of Object.entries(data.search)) {
				if (value !== undefined) searchParams.append(key, String(value));
			}

			const response = await ky.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers?${searchParams}`,
				{
					headers: getAuthJsonHeaders(),
				},
			);
			const raw = await response.json<VouchersIndexRawResponse>();

			return {
				data: raw.data ?? [],
				meta: normalizePaginationMeta(raw.meta),
			};
		},
	);

export const getVoucherFn = createServerFn({ method: "GET" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ data: Voucher }> => {
		return ky
			.get(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const createVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Voucher }> => {
		const restaurantId = formData.get("restaurant_id") as string;
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

		return ky
			.post(`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/vouchers`, {
				headers,
				body: formData,
			})
			.json();
	});

export const updateVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: unknown) => data as FormData)
	.handler(async ({ data: formData }): Promise<{ data: Voucher }> => {
		const restaurantId = formData.get("restaurant_id") as string;
		const id = formData.get("id") as string;
		const { "Content-Type": _, ...headers } = getAuthJsonHeaders();

		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${restaurantId}/vouchers/${id}`,
				{
					headers,
					body: formData,
				},
			)
			.json();
	});

export const archiveVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const restoreVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.patch(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}/restore`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const forceDeleteVoucherFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}/force_delete`,
				{
					headers: getAuthJsonHeaders(),
				},
			)
			.json();
	});

export const bulkArchiveVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/bulk_archive`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const bulkRestoreVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/bulk_restore`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const bulkForceDeleteVouchersFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; ids: string[] }) => data)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.delete(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/bulk_force_delete`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids },
				},
			)
			.json();
	});

export const bulkTogglePublicVouchersFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: { restaurantId: string; ids: string[]; isPublic: boolean }) => data,
	)
	.handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
		return ky
			.post(
				`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/bulk_toggle_public`,
				{
					headers: getAuthJsonHeaders(),
					json: { ids: data.ids, is_public: data.isPublic },
				},
			)
			.json();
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
			const result = await ky
				.get(`${getApiBaseUrl()}/api/v1/vouchers/verify`, {
					headers: getAuthJsonHeaders(),
					searchParams: {
						query: data.query,
					},
				})
				.json<VerifyVoucherResponse>();
			return result;
		} catch (error: unknown) {
			if (error instanceof HTTPError) {
				return {
					success: false,
					message: getHttpErrorMessage(error, "Failed to verify voucher"),
					data: null,
				};
			}
			return {
				success: false,
				message: "Network or server error occurred",
				data: null,
			};
		}
	});

export const redeemVoucherFn = createServerFn({ method: "POST" })
	.inputValidator(
		(data: {
			publicId?: string;
			code?: string;
			originalPrice: number;
			finalPrice: number;
			discountedPrice: number;
		}) => data,
	)
	.handler(async ({ data }) => {
		if (!data.publicId && !data.code) {
			throw new Error("publicId or code is required");
		}

		const identifierPayload = data.publicId
			? { public_id: data.publicId }
			: { code: data.code };

		return ky
			.post(`${getApiBaseUrl()}/api/v1/vouchers/redeem`, {
				headers: getAuthJsonHeaders(),
				json: {
					...identifierPayload,
					original_price: data.originalPrice,
					final_price: data.finalPrice,
					discounted_price: data.discountedPrice,
				},
			})
			.json<{ success: boolean; message: string }>();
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
			for (const id of data.voucherIds) {
				params.append("voucher_ids[]", id);
			}
			return ky
				.get(
					`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/ownership?${params}`,
					{
						headers: getAuthJsonHeaders(),
					},
				)
				.json();
		},
	);

export const distributeVoucherToAllFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string; id: string }) => data)
	.handler(
		async ({
			data,
		}): Promise<{
			success: boolean;
			message: string;
			inserted_count?: number;
			skipped_count?: number;
			skipped_customers?: Array<{
				voucher_name: string;
				voucher_code: string;
				customers: Array<{
					public_id: string;
					name: string;
					phone: string | null;
					email: string | null;
				}>;
			}>;
		}> => {
			try {
				return await ky
					.post(
						`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/${data.id}/distribute_to_all`,
						{
							headers: getAuthJsonHeaders(),
						},
					)
					.json();
			} catch (error: unknown) {
				if (error instanceof HTTPError) {
					return {
						success: false,
						message: getHttpErrorMessage(error, "Failed to distribute voucher"),
					};
				}
				return { success: false, message: "Network or server error occurred" };
			}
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
			distributed_count?: number;
			skipped_count?: number;
			skipped_customers?: Array<{
				voucher_name: string;
				voucher_code: string;
				customers: Array<{
					public_id: string;
					name: string;
					phone: string | null;
					email: string | null;
				}>;
			}>;
		}> => {
			try {
				return await ky
					.post(
						`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/distribute`,
						{
							headers: getAuthJsonHeaders(),
							json: {
								voucher_ids: data.voucher_ids,
								customer_ids: data.customer_ids,
							},
						},
					)
					.json();
			} catch (error: unknown) {
				if (error instanceof HTTPError) {
					return {
						success: false,
						message: getHttpErrorMessage(
							error,
							"Failed to distribute vouchers",
						),
					};
				}
				return { success: false, message: "Network or server error occurred" };
			}
		},
	);

export const distributeAllVouchersToAllFn = createServerFn({ method: "POST" })
	.inputValidator((data: { restaurantId: string }) => data)
	.handler(
		async ({
			data,
		}): Promise<{
			success: boolean;
			message: string;
			total_inserted?: number;
			skipped_count?: number;
			skipped_customers?: Array<{
				voucher_name: string;
				voucher_code: string;
				customers: Array<{
					public_id: string;
					name: string;
					phone: string | null;
					email: string | null;
				}>;
			}>;
		}> => {
			try {
				return await ky
					.post(
						`${getApiBaseUrl()}/api/v1/restaurants/${data.restaurantId}/vouchers/distribute_all_to_all`,
						{
							headers: getAuthJsonHeaders(),
						},
					)
					.json();
			} catch (error: unknown) {
				if (error instanceof HTTPError) {
					return {
						success: false,
						message: getHttpErrorMessage(
							error,
							"Failed to start bulk distribution",
						),
					};
				}
				return { success: false, message: "Network or server error occurred" };
			}
		},
	);
