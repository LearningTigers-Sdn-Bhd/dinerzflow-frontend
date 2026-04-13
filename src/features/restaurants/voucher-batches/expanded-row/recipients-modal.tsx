import { useEffect } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { VoucherBatch } from "@/server/api/voucher-batches/schema";
import { RecipientsTable } from "./customers-table";

export type VoucherBatchRecipientsPayload = {
	batch: VoucherBatch;
	restaurantPublicId: string;
};

export function VoucherBatchRecipientsModal({
	payload,
	close,
}: ModalContentProps<VoucherBatchRecipientsPayload>) {
	const { isBelowTablet, isInitialized } = useMediaQuery();

	useEffect(() => {
		// Only trigger the close logic if we have a valid width reading
		// and we are NOT on mobile/tablet anymore
		if (isInitialized && !isBelowTablet) {
			close();
		}
	}, [isInitialized, isBelowTablet, close]);

	return (
		<>
			<div className="flex-1 overflow-y-auto px-4 py-2 md:px-8">
				<RecipientsTable
					row={{ original: payload.batch } as any}
					restaurantPublicId={payload.restaurantPublicId}
				/>
			</div>
			<DialogFooter className="p-4 md:p-6">
				<Button variant="outline" onClick={close} className="w-full md:w-auto">
					Close
				</Button>
			</DialogFooter>
		</>
	);
}
