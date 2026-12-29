import { useState } from "react";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePosOrderAction } from "@/server/api/pos";
import type { PosOrder } from "@/server/api/pos/schema";
import { ModalForm } from "./form-modal";

export type SplitPayload = { publicId: string; order: PosOrder };

export function SplitModal({
	payload: { publicId, order },
	close,
}: ModalContentProps<SplitPayload>) {
	const action = usePosOrderAction(publicId, order.id);
	const [quantities, setQuantities] = useState<Record<number, number>>({});
	const lines = Object.entries(quantities)
		.filter(([, quantity]) => quantity > 0)
		.map(([id, quantity]) => ({ id: Number(id), quantity }));

	return (
		<ModalForm
			close={close}
			submitLabel="Move to new bill"
			disabled={lines.length === 0}
			onSubmit={async () => {
				const target = await action.mutateAsync({ type: "split", lines });
				toast.success(`Moved to order #${target.number}`);
				close();
			}}
		>
			{order.lines
				.filter((line) => line.status !== "voided")
				.map((line) => (
					<div
						key={line.id}
						className="flex items-center justify-between gap-4"
					>
						<Label htmlFor={`pos-split-${line.id}`}>
							{line.name} (of {line.quantity})
						</Label>
						<Input
							id={`pos-split-${line.id}`}
							type="number"
							min={0}
							max={line.quantity}
							className="w-20"
							value={quantities[line.id] ?? 0}
							onChange={(event) =>
								setQuantities({
									...quantities,
									[line.id]: Number(event.target.value),
								})
							}
						/>
					</div>
				))}
		</ModalForm>
	);
}
