import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import type { PaginationMeta } from "@/server/lib/types";
import {
	archiveCustomerFn,
	bulkArchiveCustomersFn,
	bulkForceDeleteCustomersFn,
	bulkRestoreCustomersFn,
	createCustomerExportFn,
	createCustomerFn,
	forceDeleteCustomerFn,
	getCustomerExportFileFn,
	getCustomerExportsFn,
	getCustomerFn,
	getCustomerLoyaltyPointsFn,
	getCustomerReviewFn,
	getCustomerReviewsFn,
	getCustomersFn,
	getForCustomerFieldFn,
	importCustomersFn,
	restoreCustomerFn,
	updateCustomerFn,
	validateImportCustomersFn,
} from "./functions";
import type {
	Customer,
	CustomerExport,
	CustomerForField,
	CustomerFormOutput,
	CustomerImportAction,
	CustomerImportEntry,
	CustomerImportResponse,
	CustomerImportValidation,
	CustomerLoyaltyPoints,
	CustomerLoyaltyPointsTransaction,
	CustomerReviewItem,
	CustomerSearch,
} from "./schema";

export const customersKeys = {
	all: ["customers"] as const,
	lists: (restaurantId: string) => ["customers", "list", restaurantId] as const,
	list: (restaurantId: string, search: CustomerSearch) =>
		["customers", "list", restaurantId, search] as const,
	forCustomerField: (restaurantId: string, q?: string) =>
		["customers", "for-customer-field", restaurantId, q ?? ""] as const,
	details: (restaurantId: string) =>
		["customers", "detail", restaurantId] as const,
	detail: (restaurantId: string, id: string) =>
		["customers", "detail", restaurantId, id] as const,
	reviewLists: (restaurantId: string, customerId: string) =>
		["customers", "reviews", "list", restaurantId, customerId] as const,
	reviewList: (restaurantId: string, customerId: string) =>
		["customers", "reviews", "list", restaurantId, customerId] as const,
	reviewDetails: (restaurantId: string, customerId: string) =>
		["customers", "reviews", "detail", restaurantId, customerId] as const,
	reviewDetail: (restaurantId: string, customerId: string, reviewId: string) =>
		[
			"customers",
			"reviews",
			"detail",
			restaurantId,
			customerId,
			reviewId,
		] as const,
	loyaltyPoints: (restaurantId: string, customerId: string) =>
		["customers", "loyalty-points", restaurantId, customerId] as const,
	exports: (restaurantId: string) =>
		["customers", "exports", restaurantId] as const,
};

export const customersListQueryOptions = (
	restaurantId: string,
	search: CustomerSearch,
) =>
	queryOptions({
		queryKey: customersKeys.list(restaurantId, search),
		queryFn: () => getCustomersFn({ data: { restaurantId, search } }),
	});

export const customerExportsQueryOptions = (restaurantId: string) =>
	queryOptions({
		queryKey: customersKeys.exports(restaurantId),
		queryFn: () => getCustomerExportsFn({ data: { restaurantId } }),
	});

export const customerQueryOptions = (restaurantId: string, id: string) =>
	queryOptions({
		queryKey: customersKeys.detail(restaurantId, id),
		queryFn: () => getCustomerFn({ data: { restaurantId, id } }),
	});

export const customerReviewsQueryOptions = (
	restaurantId: string,
	customerId: string,
) =>
	queryOptions({
		queryKey: customersKeys.reviewList(restaurantId, customerId),
		queryFn: () => getCustomerReviewsFn({ data: { restaurantId, customerId } }),
	});

export const customerReviewQueryOptions = (
	restaurantId: string,
	customerId: string,
	reviewId: string,
) =>
	queryOptions({
		queryKey: customersKeys.reviewDetail(restaurantId, customerId, reviewId),
		queryFn: () =>
			getCustomerReviewFn({ data: { restaurantId, customerId, reviewId } }),
	});

export const customerLoyaltyPointsQueryOptions = (
	restaurantId: string,
	customerId: string,
) =>
	queryOptions({
		queryKey: customersKeys.loyaltyPoints(restaurantId, customerId),
		queryFn: () =>
			getCustomerLoyaltyPointsFn({ data: { restaurantId, customerId } }),
	});

export const getForCustomerFieldQueryOptions = (
	restaurantId: string,
	q?: string,
) =>
	queryOptions({
		queryKey: customersKeys.forCustomerField(restaurantId, q),
		queryFn: () => getForCustomerFieldFn({ data: { restaurantId, q } }),
	});

const { queryClient } = getContext();

export async function createCustomer(
	restaurantId: string,
	values: CustomerFormOutput,
) {
	const result = await createCustomerFn({
		data: { restaurantId, values },
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	return result;
}

export async function updateCustomer(
	restaurantId: string,
	params: { id: string; values: CustomerFormOutput },
) {
	const result = await updateCustomerFn({
		data: { restaurantId, id: params.id, values: params.values },
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.detail(restaurantId, params.id),
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	return result;
}

export async function archiveCustomer(restaurantId: string, id: string) {
	const result = await archiveCustomerFn({ data: { restaurantId, id } });
	queryClient.invalidateQueries({
		queryKey: customersKeys.detail(restaurantId, id),
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	return result;
}

export async function restoreCustomer(restaurantId: string, id: string) {
	const result = await restoreCustomerFn({ data: { restaurantId, id } });
	queryClient.invalidateQueries({
		queryKey: customersKeys.detail(restaurantId, id),
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	return result;
}

export async function forceDeleteCustomer(restaurantId: string, id: string) {
	const result = await forceDeleteCustomerFn({ data: { restaurantId, id } });
	queryClient.invalidateQueries({
		queryKey: customersKeys.detail(restaurantId, id),
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	return result;
}

export async function bulkArchiveCustomers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	const result = await bulkArchiveCustomersFn({ data: { restaurantId, ids } });
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: customersKeys.detail(restaurantId, id),
		});
	}
	return result;
}

export async function bulkRestoreCustomers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	const result = await bulkRestoreCustomersFn({ data: { restaurantId, ids } });
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: customersKeys.detail(restaurantId, id),
		});
	}
	return result;
}

export async function bulkForceDeleteCustomers(
	restaurantId: string,
	ids: string[],
) {
	if (ids.length === 0) return;
	const result = await bulkForceDeleteCustomersFn({
		data: { restaurantId, ids },
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	for (const id of ids) {
		queryClient.invalidateQueries({
			queryKey: customersKeys.detail(restaurantId, id),
		});
	}
	return result;
}

export async function createCustomerExport(
	restaurantId: string,
	format: "csv" | "xlsx" = "xlsx",
) {
	const response = await createCustomerExportFn({
		data: { restaurantId, format },
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.exports(restaurantId),
	});
	return response;
}

export async function getCustomerExportFile(
	restaurantId: string,
	exportId: number,
	format: "csv" | "xlsx" = "xlsx",
) {
	return getCustomerExportFileFn({
		data: { restaurantId, exportId, format },
	});
}

export async function validateImportCustomers(
	restaurantId: string,
	file: File,
) {
	const formData = new FormData();
	formData.append("file", file);
	formData.append("restaurantId", restaurantId);

	return validateImportCustomersFn({
		data: formData,
	});
}

export async function importCustomers(
	restaurantId: string,
	data: CustomerImportAction,
) {
	const result = await importCustomersFn({
		data: { restaurantId, data },
	});
	queryClient.invalidateQueries({
		queryKey: customersKeys.lists(restaurantId),
	});
	return result;
}

export type {
	Customer,
	CustomerExport,
	CustomerForField,
	CustomerFormOutput,
	CustomerImportAction,
	CustomerImportEntry,
	CustomerImportResponse,
	CustomerImportValidation,
	CustomerLoyaltyPoints,
	CustomerLoyaltyPointsTransaction,
	CustomerReviewItem,
	CustomerSearch,
	PaginationMeta,
};
