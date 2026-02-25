import type { Table } from "@tanstack/react-table";
import {
	type Premise,
	premiseSearchDefaults,
} from "@/server/api/premises/schema";

function getSingleValue(
	table: Table<Premise>,
	columnId: string,
): string | undefined {
	const filter = table
		.getState()
		.columnFilters.find((columnFilter) => columnFilter.id === columnId);
	if (!filter) return undefined;

	const value = filter.value;

	if (Array.isArray(value)) {
		return value.length > 0 ? String(value[0]) : undefined;
	}

	return value ? String(value) : undefined;
}

export function isPremisesFilterDirty(table: Table<Premise>) {
	if (table.getState().globalFilter) return true;

	const status = getSingleValue(table, "status");
	if (status && status !== premiseSearchDefaults.status) return true;

	const activeStatus = getSingleValue(table, "active_status");
	if (activeStatus && activeStatus !== premiseSearchDefaults.active_status)
		return true;

	const nameFilter = getSingleValue(table, "name");
	if (nameFilter && nameFilter.trim() !== "") return true;

	const knownFilterIds = new Set(["status", "active_status", "name"]);
	const hasUnknownFilters = table
		.getState()
		.columnFilters.some(
			(filter) =>
				!knownFilterIds.has(filter.id) &&
				(Array.isArray(filter.value)
					? filter.value.length > 0
					: !!filter.value),
		);

	return hasUnknownFilters;
}
