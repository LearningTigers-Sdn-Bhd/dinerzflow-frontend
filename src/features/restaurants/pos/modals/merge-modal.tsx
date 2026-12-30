import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { posOrdersQueryOptions, usePosOrderAction } from "@/server/api/pos";
import type { PosOrder } from "@/server/api/pos/schema";
import { formatMoney } from "../money";
import { orderTitle } from "../order-ticket";
import { ModalForm } from "./form-modal";

export type MergePayload = { publicId: string; order: PosOrder };

export function MergeModal({
	payload: { publicId, order },
	close,
}: ModalContentProps<MergePayload>) {
	const action = usePosOrderAction(publicId, order.id);
	const { data: orders } = useQuery(posOrdersQueryOptions(publicId));
	const [otherId, setOtherId] = useState("");
	const others = orders?.data.filter(
		(other) =>
			other.id !== order.id &&
			other.lines.length > 0 &&
			// One bill has one set of rates, so takeaway and dine-in stay apart.
			other.service_charge_rate === order.service_charge_rate &&
			other.tax_rate === order.tax_rate,
	);

	return (
		<ModalForm
			close={close}
			submitLabel="Merge"
			disabled={!otherId}
			onSubmit={async () => {
				await action.mutateAsync({ type: "merge", order_id: otherId });
				toast.success("Bills merged");
				close();
			}}
		>
			<div className="grid gap-1.5">
				<Label htmlFor="pos-merge-order">Bill to add to this one</Label>
				<NativeSelect
					id="pos-merge-order"
					className="w-full"
					value={otherId}
					onChange={(event) => setOtherId(event.target.value)}
				>
					<NativeSelectOption value="">
						{others?.length === 0
							? "No bill with the same charges"
							: "Choose a bill"}
					</NativeSelectOption>
					{others?.map((other) => (
						<NativeSelectOption key={other.id} value={other.id}>
							{orderTitle(other)} · #{other.number} ·{" "}
							{formatMoney(other.balance)}
						</NativeSelectOption>
					))}
				</NativeSelect>
			</div>
		</ModalForm>
	);
}
