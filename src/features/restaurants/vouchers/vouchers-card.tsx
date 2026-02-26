import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Voucher } from "@/server/api/vouchers/schema";
import {
	type VoucherActionHandlers,
	VoucherActionMenu,
} from "./data/action-menu";

type VoucherCardProps = React.ComponentPropsWithoutRef<typeof Card> & {
	voucher: Voucher;
	permissions: {
		canEditVouchers: boolean;
		canArchiveVouchers: boolean;
		canForceDeleteVouchers: boolean;
	};
	actions: VoucherActionHandlers;
};

export function VoucherCard({
	voucher,
	permissions,
	actions,
	className,
	...props
}: VoucherCardProps) {
	const isArchived = voucher.deleted_at !== null;
	const type = voucher.voucher_type;
	const value = voucher.value;

	let displayValue = "";
	if (type === "percentage") displayValue = `${value}%`;
	else if (type === "fixed") displayValue = `$${value}`;
	else displayValue = "Free Items";

	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
				<div className="space-y-1">
					<CardTitle className="text-base font-bold">{voucher.name}</CardTitle>
					<p className="text-xs font-mono text-muted-foreground">
						{voucher.code}
					</p>
				</div>
				<VoucherActionMenu
					voucher={voucher}
					permissions={permissions}
					actions={actions}
				/>
			</CardHeader>
			<CardContent className="p-4 pt-0">
				<div className="flex flex-col gap-2">
					<div className="text-sm text-muted-foreground line-clamp-1">
						{voucher.description || "No description"}
					</div>
					<div className="flex items-center gap-2">
						<Badge variant="outline">{displayValue}</Badge>
						<Badge variant={voucher.active_status ? "default" : "secondary"}>
							{voucher.active_status ? "Active" : "Inactive"}
						</Badge>
						{isArchived && <Badge variant="outline">Archived</Badge>}
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
