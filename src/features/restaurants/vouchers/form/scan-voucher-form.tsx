import type { ModalContentProps } from "@/components/modal/modal-provider";
import { ScanVoucherForm as BaseScanVoucherForm } from "@/features/vouchers/form/scan-voucher-form";

interface ScanVoucherFormPayload {
	restaurantId: string;
}

export function ScanVoucherForm({
	payload,
	close,
}: ModalContentProps<ScanVoucherFormPayload>) {
	return (
		<BaseScanVoucherForm
			variant="modal"
			payload={{ restaurantId: payload.restaurantId }}
			close={close}
		/>
	);
}
