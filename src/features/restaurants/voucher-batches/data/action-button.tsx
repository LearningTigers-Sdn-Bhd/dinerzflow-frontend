import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";

export type VoucherBatchActionHandlers = {
	onResend: (batch: VoucherBatch) => void;
};

export function VoucherBatchActionButton({
	batch,
	permissions,
	actions,
}: {
	batch: VoucherBatch;
	permissions: {
		canResendVoucherBatches: boolean;
	};
	actions: VoucherBatchActionHandlers;
}) {
	if (!permissions.canResendVoucherBatches) {
		return null;
	}

	return (
		<Button
			variant="outline"
			size="sm"
			className="h-8 gap-2 px-2 lg:px-3"
			onClick={(e) => {
				e.stopPropagation();
				actions.onResend(batch);
			}}
		>
			<Send className="h-4 w-4" />
			<span className="hidden lg:inline">Resend Batch</span>
		</Button>
	);
}
