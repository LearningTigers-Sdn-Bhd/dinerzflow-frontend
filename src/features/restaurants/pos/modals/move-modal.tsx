import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { usePosOrderAction } from "@/server/api/pos";
import type { PosOrder } from "@/server/api/pos/schema";
import { tablesQueryOptions } from "@/server/api/table-planning";
import { ModalForm } from "./form-modal";

export type MovePayload = { publicId: string; order: PosOrder };

export function MoveModal({
	payload: { publicId, order },
	close,
}: ModalContentProps<MovePayload>) {
	const action = usePosOrderAction(publicId, order.id);
	const { data: tables } = useQuery(tablesQueryOptions(publicId, ""));
	const [tableId, setTableId] = useState(String(order.table?.id ?? ""));

	return (
		<ModalForm
			close={close}
			submitLabel="Move"
			onSubmit={async () => {
				await action.mutateAsync({
					type: "move",
					table_id: tableId ? Number(tableId) : null,
				});
				close();
			}}
		>
			<div className="grid gap-1.5">
				<Label htmlFor="pos-move-table">Table</Label>
				<NativeSelect
					id="pos-move-table"
					className="w-full"
					value={tableId}
					onChange={(event) => setTableId(event.target.value)}
				>
					<NativeSelectOption value="">No table</NativeSelectOption>
					{tables?.data.map((table) => (
						<NativeSelectOption key={table.id} value={table.id}>
							{table.table_number}
						</NativeSelectOption>
					))}
				</NativeSelect>
			</div>
		</ModalForm>
	);
}
