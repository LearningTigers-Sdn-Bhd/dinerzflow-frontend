import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { usePosOrderAction } from "@/server/api/pos";
import type { PosOrder } from "@/server/api/pos/schema";
import { ModalForm } from "./form-modal";

type DiscountKind = "voucher" | "percentage" | "fixed";

export type DiscountPayload = {
	publicId: string;
	order: PosOrder;
	canManage: boolean;
};

export function DiscountModal({
	payload: { publicId, order, canManage },
	close,
}: ModalContentProps<DiscountPayload>) {
	const action = usePosOrderAction(publicId, order.id);
	const [kind, setKind] = useState<DiscountKind>("voucher");
	const [value, setValue] = useState("");
	const [reason, setReason] = useState("");
	const [lineId, setLineId] = useState("");

	return (
		<ModalForm
			close={close}
			submitLabel="Apply"
			onSubmit={async () => {
				await action.mutateAsync(
					kind === "voucher"
						? {
								type: "voucher",
								voucher_code: value,
								line_id: lineId ? Number(lineId) : undefined,
							}
						: {
								type: "discount",
								discount_type: kind,
								discount_value: value,
								reason,
							},
				);
				close();
			}}
		>
			{canManage && (
				<div className="grid gap-1.5">
					<Label htmlFor="pos-discount-kind">Type</Label>
					<NativeSelect
						id="pos-discount-kind"
						className="w-full"
						value={kind}
						onChange={(event) => {
							setKind(event.target.value as DiscountKind);
							setValue("");
						}}
					>
						<NativeSelectOption value="voucher">
							Customer voucher
						</NativeSelectOption>
						<NativeSelectOption value="percentage">
							Percentage
						</NativeSelectOption>
						<NativeSelectOption value="fixed">Fixed amount</NativeSelectOption>
					</NativeSelect>
				</div>
			)}
			<div className="grid gap-1.5">
				<Label htmlFor="pos-discount-value">
					{kind === "voucher"
						? "Voucher code"
						: kind === "percentage"
							? "Percent off"
							: "Amount off (RM)"}
				</Label>
				<Input
					id="pos-discount-value"
					required
					autoFocus
					{...(kind === "voucher"
						? { type: "text" }
						: {
								type: "number",
								min: "0.01",
								step: "0.01",
								max: kind === "percentage" ? 100 : undefined,
							})}
					value={value}
					onChange={(event) => setValue(event.target.value)}
				/>
			</div>
			{kind === "voucher" && (
				<div className="grid gap-1.5">
					<Label htmlFor="pos-discount-line">
						Free dish (only for a free item voucher)
					</Label>
					<NativeSelect
						id="pos-discount-line"
						className="w-full"
						value={lineId}
						onChange={(event) => setLineId(event.target.value)}
					>
						<NativeSelectOption value="">None</NativeSelectOption>
						{order.lines
							.filter((line) => line.status !== "voided")
							.map((line) => (
								<NativeSelectOption key={line.id} value={line.id}>
									{line.name}
								</NativeSelectOption>
							))}
					</NativeSelect>
				</div>
			)}
			{kind !== "voucher" && (
				<div className="grid gap-1.5">
					<Label htmlFor="pos-discount-reason">Reason</Label>
					<Input
						id="pos-discount-reason"
						required
						value={reason}
						onChange={(event) => setReason(event.target.value)}
					/>
				</div>
			)}
		</ModalForm>
	);
}
