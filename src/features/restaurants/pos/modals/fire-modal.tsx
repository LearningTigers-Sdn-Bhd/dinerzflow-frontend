import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { PosOrderLine } from "@/server/api/pos/schema";
import { ModalForm } from "./form-modal";

export type FirePayload = {
	lines: PosOrderLine[];
	onFire: (lineIds: number[]) => Promise<unknown>;
};

/** Sends one course now. The rest stays on the bill as New. */
export function FireModal({
	payload: { lines, onFire },
	close,
}: ModalContentProps<FirePayload>) {
	const [ids, setIds] = useState<number[]>([]);

	return (
		<ModalForm
			close={close}
			submitLabel="Send"
			disabled={ids.length === 0}
			onSubmit={async () => {
				await onFire(ids);
				close();
			}}
		>
			{lines.map((line) => (
				<div key={line.id} className="flex min-h-11 items-center gap-3">
					<Checkbox
						id={`pos-fire-${line.id}`}
						checked={ids.includes(line.id)}
						onCheckedChange={(checked) =>
							setIds(
								checked
									? [...ids, line.id]
									: ids.filter((id) => id !== line.id),
							)
						}
					/>
					<Label htmlFor={`pos-fire-${line.id}`} className="flex-1 text-base">
						{line.quantity} × {line.name}
					</Label>
				</div>
			))}
		</ModalForm>
	);
}
