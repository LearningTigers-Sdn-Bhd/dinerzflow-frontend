import { Eye } from "lucide-react";
import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Voucher } from "@/server/api/vouchers/schema";
import {
	type VoucherActionHandlers,
	VoucherActionMenu,
} from "./data/action-menu";
import {
	getVoucherActiveStatusBadgeMeta,
	getVoucherVisibilityBadgeMeta,
} from "./lib/voucher-badges";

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
	const activeStatusBadge = getVoucherActiveStatusBadgeMeta(
		voucher.active_status,
	);
	const visibilityBadge = getVoucherVisibilityBadgeMeta(isArchived);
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
				<div className="flex flex-col gap-3">
					<div className="text-sm text-muted-foreground line-clamp-1">
						{voucher.description || "No description"}
					</div>
					<div className="flex items-center justify-between gap-2">
						<div className="flex items-center gap-2">
							<Badge variant="outline">{displayValue}</Badge>
							<Badge variant={activeStatusBadge.variant}>
								{activeStatusBadge.label}
							</Badge>
							{isArchived && (
								<Badge variant={visibilityBadge.variant}>
									{visibilityBadge.label}
								</Badge>
							)}
						</div>
						<Button
							variant="ghost"
							size="icon"
							className="h-8 w-8 text-muted-foreground hover:text-foreground"
							onClick={(e) => {
								e.stopPropagation();
								actions.onPreview(voucher);
							}}
						>
							<Eye className="h-4 w-4" />
							<span className="sr-only">Preview Ticket</span>
						</Button>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
