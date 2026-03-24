import { queryOptions } from "@tanstack/react-query";
import { getContext } from "@/components/provider/root-provider";
import type { PaginationMeta } from "@/server/lib/types";
import {
	archiveCustomerFn,
	bulkArchiveCustomersFn,
	bulkForceDeleteCustomersFn,
	bulkRestoreCustomersFn,
	createCustomerFn,
	forceDeleteCustomerFn,
	getCustomerFn,
	getCustomersFn,
	getForCustomerFieldFn,
	restoreCustomerFn,
	updateCustomerFn,
} from "./functions";
import type {
	Customer,
	CustomerForField,
	CustomerFormOutput,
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
};

export const customersListQueryOptions = (
	restaurantId: string,
	search: CustomerSearch,
) =>
	queryOptions({
		queryKey: customersKeys.list(restaurantId, search),
		queryFn: () => getCustomersFn({ data: { restaurantId, search } }),
	});

export const customerQueryOptions = (restaurantId: string, id: string) =>
	queryOptions({
		queryKey: customersKeys.detail(restaurantId, id),
		queryFn: () => getCustomerFn({ data: { restaurantId, id } }),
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

export type {
	Customer,
	CustomerForField,
	CustomerFormOutput,
	CustomerSearch,
	PaginationMeta,
};
