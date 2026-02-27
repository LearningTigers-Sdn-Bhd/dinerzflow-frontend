import { useMemo } from "react";
import {
	DataTableEmpty,
	DataTableLayout,
	DataTableProvider,
	useDataTableContext,
} from "@/components/data-table";
import { useEnsurePageInRange } from "@/hooks/use-table-url-state";
import type {
	RestaurantMember,
	RestaurantMemberSearch,
} from "@/server/api/restaurant-team/schema";
import { RestaurantMemberCard } from "./card";
import type { RestaurantMemberActionHandlers } from "./data/action-menu";
import { getRestaurantTeamColumns } from "./data/columns";
import { restaurantTeamTableConfig } from "./data/control";
import { useRestaurantTeamUrlState } from "./hooks/use-team-url-state";
import { useRestaurantTeamContext } from "./restaurant-team-context";

export function RestaurantTeamTable({
	data,
	search,
	pageCount,
}: {
	data: RestaurantMember[];
	search: RestaurantMemberSearch;
	pageCount: number;
}) {
	const {
		openEditModal,
		openRemoveConfirm,
		permissions: { canManageMember },
	} = useRestaurantTeamContext();
	const actions = useMemo<RestaurantMemberActionHandlers>(
		() => ({
			onEdit: openEditModal,
			onRemove: openRemoveConfirm,
		}),
		[openEditModal, openRemoveConfirm],
	);

	const tableUrlState = useRestaurantTeamUrlState(search);
	useEnsurePageInRange(tableUrlState.ensurePageInRange, pageCount);

	const columns = useMemo(
		() => getRestaurantTeamColumns(canManageMember, actions),
		[canManageMember, actions],
	);
	const config = useMemo(
		() => ({
			...restaurantTeamTableConfig,
			isFiltered: tableUrlState.isFiltered,
		}),
		[tableUrlState.isFiltered],
	);

	return (
		<DataTableProvider<RestaurantMember>
			data={data}
			columns={columns}
			config={config}
			entityName="Member"
			enableRowSelection={false}
			controlled={{
				...tableUrlState,
				manualFiltering: true,
				manualPagination: true,
				pageCount,
			}}
		>
			<DataTableLayout<RestaurantMember>
				mobileList={
					<TeamMobileList canManageMember={canManageMember} actions={actions} />
				}
			/>
		</DataTableProvider>
	);
}

function TeamMobileList({
	canManageMember,
	actions,
}: {
	canManageMember: (member: RestaurantMember) => boolean;
	actions: RestaurantMemberActionHandlers;
}) {
	const { table } = useDataTableContext<RestaurantMember>();
	const rows = table.getRowModel().rows;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => (
				<RestaurantMemberCard
					key={row.id}
					member={row.original}
					canManage={canManageMember(row.original)}
					actions={actions}
				/>
			))}
		</div>
	);
}
