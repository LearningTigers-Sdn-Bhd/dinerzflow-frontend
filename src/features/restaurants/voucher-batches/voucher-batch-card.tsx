import { Hash, MessageSquare, Users } from "lucide-react";
import type React from "react";
import { DataTableTimestampCell } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";
import {
	VoucherBatchActionButton,
	type VoucherBatchActionHandlers,
} from "./data/action-button";

type VoucherBatchCardProps = React.ComponentPropsWithoutRef<typeof Card> & {
	batch: VoucherBatch;
	permissions: {
		canResendVoucherBatches: boolean;
	};
	actions: VoucherBatchActionHandlers;
	onViewRecipients: () => void;
};

export function VoucherBatchCard({
	batch,
	permissions,
	actions,
	onViewRecipients,
	className,
	...props
}: VoucherBatchCardProps) {
	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-start justify-between space-y-0 p-4 pb-2">
				<div className="min-w-0 flex-1">
					<div className="flex items-center gap-2">
						<CardTitle className="truncate font-mono text-muted-foreground text-xs">
							{batch.public_id}
						</CardTitle>
					</div>
					<div className="mt-2 flex flex-wrap gap-1">
						{batch.voucher_codes.map((code) => (
							<Badge
								key={code}
								variant="outline"
								className="font-mono text-[10px]"
							>
								{code}
							</Badge>
						))}
					</div>
				</div>
				<VoucherBatchActionButton
					batch={batch}
					permissions={permissions}
					actions={actions}
				/>
			</CardHeader>
			<CardContent className="space-y-3 p-4 pt-0">
				<div className="grid grid-cols-2 gap-2 text-xs">
					<div className="flex items-center gap-1.5 text-muted-foreground">
						<MessageSquare className="h-3.5 w-3.5" />
						<span className="truncate">{batch.event_message}</span>
					</div>
					<button
						type="button"
						className="flex cursor-pointer items-center gap-1.5 text-primary hover:underline"
						onClick={(e) => {
							e.stopPropagation();
							onViewRecipients();
						}}
					>
						<Users className="h-3.5 w-3.5" />
						<span>{batch.customer_count} Recipients</span>
					</button>
				</div>

				<div className="flex items-center justify-between border-t pt-2 text-[10px] text-muted-foreground">
					<div className="flex items-center gap-1">
						<Hash className="h-3 w-3" />
						<span>{batch.public_id.split("-")[0]}...</span>
					</div>
					<DataTableTimestampCell value={batch.created_at} className="p-0" />
				</div>
			</CardContent>
		</Card>
	);
}
