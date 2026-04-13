import { Send } from "lucide-react";
import { Heading } from "@/components/ui/heading";

export function VoucherBatchesHeader() {
	return (
		<Heading
			title="Vouchers Sent"
			description="View and resend batches of vouchers distributed to customers."
			icon={Send}
		/>
	);
}
