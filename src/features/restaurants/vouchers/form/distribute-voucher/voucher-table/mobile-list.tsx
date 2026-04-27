import { Check, Ticket } from "lucide-react";
import {
	DataTableEmpty,
	useDataTableContext,
	useDataTableMobileSelection,
} from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Voucher } from "@/server/api/vouchers/schema";

export function VoucherPickerMobileList() {
	const { table } = useDataTableContext<Voucher>();
	const rows = table.getRowModel().rows;
	const hasSelectedRows = table.getFilteredSelectedRowModel().rows.length > 0;
	const { getCardSelectionHandlers } = useDataTableMobileSelection<Voucher>();

	if (rows.length === 0) {
		return <DataTableEmpty className="bg-card" />;
	}

	return (
		<div className="space-y-3">
			{rows.map((row) => {
				const voucher = row.original;
				const canSelect = row.getCanSelect();

				return (
					<Card
						key={row.id}
						className={cn(
							"overflow-hidden border bg-card transition-colors",
							canSelect && "cursor-pointer",
							row.getIsSelected() && "border-primary ring-1 ring-primary/40",
							!canSelect && "opacity-70",
						)}
						{...(canSelect
							? getCardSelectionHandlers(row, hasSelectedRows)
							: {})}
					>
						<CardContent className="p-4">
							<div className="flex items-start justify-between gap-3">
								<div className="min-w-0">
									<p className="truncate font-semibold text-sm">
										{voucher.name}
									</p>
									<p className="truncate font-mono text-muted-foreground text-xs">
										{voucher.code}
									</p>
								</div>
								{row.getIsSelected() ? (
									<Check className="h-4 w-4 text-primary" />
								) : (
									<Ticket className="h-4 w-4 text-muted-foreground" />
								)}
							</div>

							<div className="mt-3 flex flex-wrap items-center gap-2">
								<Badge
									variant={
										voucher.lifecycle_state === "active"
											? "default"
											: "secondary"
									}
								>
									{voucher.lifecycle_state === "active" ? "Running" : "Closed"}
								</Badge>
								{voucher.is_limited ? (
									<Badge
										variant={
											(voucher.available_count ?? 0) > 0
												? "outline"
												: "destructive"
										}
									>
										{(voucher.available_count ?? 0) > 0
											? `${voucher.available_count} left`
											: "No Stocks"}
									</Badge>
								) : (
									<Badge variant="outline">Unlimited</Badge>
								)}
							</div>
						</CardContent>
					</Card>
				);
			})}
		</div>
	);
}
