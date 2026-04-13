import { useSuspenseQuery } from "@tanstack/react-query";
import type { Row } from "@tanstack/react-table";
import { Loader2 } from "lucide-react";
import { useMemo } from "react";
import {
	DataTableEmpty,
	DataTableLayout,
	DataTableProvider,
	useDataTableContext,
} from "@/components/data-table";
import { cn } from "@/lib/utils";
import { restaurantQueryOptions } from "@/server/api/restaurants";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";
import { CustomerCard } from "./customers-card";
import {
	CustomerTableProvider,
	useCustomerTable,
} from "./customer-table-context";
import { type CustomerDetail, getCustomerColumns } from "./data/columns";
import { useCustomerTableConfig } from "./hooks/use-customer-table-config";

export function RecipientsTable({
	row,
	restaurantPublicId,
}: {
	row: Row<VoucherBatch>;
	restaurantPublicId: string;
}) {
	return (
		<CustomerTableProvider
			restaurantPublicId={restaurantPublicId}
			batchPublicId={row.original.public_id}
		>
			<RecipientsTableContent restaurantPublicId={restaurantPublicId} />
		</CustomerTableProvider>
	);
}

function RecipientsTableContent({
	restaurantPublicId,
}: { restaurantPublicId: string }) {
	const { data: restaurantResponse } = useSuspenseQuery(
		restaurantQueryOptions(restaurantPublicId),
	);
	const restaurant = restaurantResponse.data;

	const { data, isLoading, isError } = useCustomerTable();
	const columns = useMemo(
		() => getCustomerColumns(restaurantPublicId, restaurant.custom_labels),
		[restaurantPublicId, restaurant.custom_labels],
	);
	const config = useCustomerTableConfig();

	if (isLoading) {
		return (
			<div className="flex h-32 items-center justify-center border-y bg-muted/20">
				<Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
				<span className="ml-2 font-medium italic text-muted-foreground text-xs">
					Syncing recipients...
				</span>
			</div>
		);
	}

	if (isError || !data) {
		return (
			<div className="flex h-24 items-center justify-center border-y bg-destructive/5">
				<span className="font-medium text-destructive text-xs">
					Failed to sync recipients for this batch.
				</span>
			</div>
		);
	}

	return (
		<div>
			<DataTableProvider
				data={data.customers}
				columns={columns}
				getRowId={(r) => r.public_id}
				enableRowSelection={false}
				config={config}
				controlled={{
					pagination: {
						pageIndex: 0,
						pageSize: 1000,
					},
				}}
			>
				<div>
					<DataTableLayout
						hidePagination
						mobileList={
							<RecipientsMobileList restaurantPublicId={restaurantPublicId} />
						}
					/>
				</div>
			</DataTableProvider>
		</div>
	);
}

function RecipientsMobileList({
	restaurantPublicId,
}: { restaurantPublicId: string }) {
	const { table } = useDataTableContext<CustomerDetail>();
	const rows = table.getRowModel().rows;

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3 p-3">
			{rows.map((row) => (
				<CustomerCard
					key={row.id}
					customer={row.original}
					restaurantPublicId={restaurantPublicId}
					className={cn("border shadow-sm")}
				/>
			))}
		</div>
	);
}
