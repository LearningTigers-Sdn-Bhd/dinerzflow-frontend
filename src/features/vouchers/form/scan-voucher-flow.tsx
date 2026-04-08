import type { ModalContentProps } from "@/components/modal/modal-provider";
import { ScanVoucherForm } from "./scan-voucher-form";

export interface ScanVoucherFlowPayload {
	restaurantId: string;
}

export function ScanVoucherFlow({
	variant = "modal",
	...props
}: ModalContentProps<ScanVoucherFlowPayload> & {
	variant?: "inline" | "modal";
}) {
	return <ScanVoucherForm variant={variant} {...props} />;
}
