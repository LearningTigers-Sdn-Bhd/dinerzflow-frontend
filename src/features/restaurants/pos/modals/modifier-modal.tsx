import { useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PosItem, PosModifier } from "@/server/api/pos/schema";
import { GUEST_TEXT, type GuestText } from "../guest-language";
import { formatMoney, toSen } from "../money";
import { ModalForm } from "./form-modal";

export type ModifierPayload = {
	item: Omit<PosItem, "recipe">;
	onAdd: (modifiers: PosModifier[], note: string) => Promise<unknown>;
	/** Staff read English. Diners choose. */
	text?: GuestText;
};

export function ModifierModal({
	payload: { item, onAdd, text = GUEST_TEXT.en },
	close,
}: ModalContentProps<ModifierPayload>) {
	const [chosen, setChosen] = useState<PosModifier[]>([]);
	const [note, setNote] = useState("");

	const countIn = (group: string) =>
		chosen.filter((modifier) => modifier.group === group).length;
	const isComplete = item.modifier_groups.every(
		(group) => countIn(group.name) >= group.min,
	);

	const toggle = (group: PosItem["modifier_groups"][number], option: string) =>
		setChosen((current) => {
			const isChosen = current.some(
				(m) => m.group === group.name && m.option === option,
			);
			if (isChosen) {
				return current.filter(
					(m) => !(m.group === group.name && m.option === option),
				);
			}
			const added = { group: group.name, option };
			// A single-choice group swaps. A full multi-choice group ignores the tap.
			if (group.max === 1) {
				return [...current.filter((m) => m.group !== group.name), added];
			}
			return current.filter((m) => m.group === group.name).length < group.max
				? [...current, added]
				: current;
		});

	return (
		<ModalForm
			close={close}
			submitLabel={text.addToOrder}
			cancelLabel={text.cancel}
			disabled={!isComplete}
			onSubmit={async () => {
				await onAdd(chosen, note);
				close();
			}}
		>
			{item.modifier_groups.map((group) => (
				<fieldset key={group.name} className="grid gap-2">
					<legend className="mb-2 font-medium">
						{group.name}{" "}
						<span className="font-normal text-muted-foreground text-xs">
							{group.min > 0 ? `${text.atLeast} ${group.min}` : text.optional}
							{group.max > 1 ? `, ${text.upTo} ${group.max}` : ""}
						</span>
					</legend>
					<div className="flex flex-wrap gap-2">
						{group.options.map((option) => {
							const isChosen = chosen.some(
								(m) => m.group === group.name && m.option === option.name,
							);
							return (
								<Button
									key={option.name}
									variant={isChosen ? "default" : "outline"}
									aria-pressed={isChosen}
									className="h-11"
									onClick={() => toggle(group, option.name)}
								>
									{option.name}
									{toSen(option.price) > 0 && ` +${formatMoney(option.price)}`}
								</Button>
							);
						})}
					</div>
				</fieldset>
			))}
			<div className="grid gap-1.5">
				<Label htmlFor="pos-line-note">{text.note}</Label>
				<Input
					id="pos-line-note"
					value={note}
					onChange={(event) => setNote(event.target.value)}
				/>
			</div>
		</ModalForm>
	);
}
