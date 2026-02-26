import type { Table } from "@tanstack/react-table";
import {
	type RestaurantMember,
	restaurantMemberSearchDefaults,
} from "@/server/api/restaurant-team/schema";

function getSingleValue(
	table: Table<RestaurantMember>,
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

export function isTeamFilterDirty(table: Table<RestaurantMember>) {
	if (table.getState().globalFilter) return true;

	const role = getSingleValue(table, "role");
	if (role && role !== restaurantMemberSearchDefaults.role) return true;

	const nameFilter = getSingleValue(table, "name");
	if (nameFilter && nameFilter.trim() !== "") return true;

	const knownFilterIds = new Set(["role", "name"]);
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
