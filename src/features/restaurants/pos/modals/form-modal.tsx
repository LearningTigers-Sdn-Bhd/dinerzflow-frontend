import { type ReactNode, useState } from "react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";

/** Modal body with a submit button. A failed mutation shows its toast and keeps the modal open. */
export function ModalForm({
	children,
	submitLabel,
	cancelLabel = "Cancel",
	destructive,
	disabled,
	close,
	onSubmit,
}: {
	children: ReactNode;
	submitLabel: string;
	cancelLabel?: string;
	destructive?: boolean;
	disabled?: boolean;
	close: () => void;
	onSubmit: () => Promise<unknown>;
}) {
	const [isPending, setIsPending] = useState(false);

	return (
		<form
			className="grid gap-4"
			onSubmit={async (event) => {
				event.preventDefault();
				setIsPending(true);
				try {
					await onSubmit();
				} catch {
					// The mutation already told the user why.
				} finally {
					setIsPending(false);
				}
			}}
		>
			{children}
			<DialogFooter>
				<Button variant="outline" onClick={close}>
					{cancelLabel}
				</Button>
				<Button
					type="submit"
					variant={destructive ? "destructive" : "default"}
					disabled={disabled || isPending}
				>
					{isPending ? "Saving..." : submitLabel}
				</Button>
			</DialogFooter>
		</form>
	);
}

export type FieldConfig = {
	name: string;
	label: string;
	type?:
		| "text"
		| "money"
		| "count"
		| "quantity"
		| "email"
		| "tel"
		| "password"
		| "time";
	/** Shows a list to choose from instead of an input. */
	options?: { value: string; label: string }[];
	defaultValue?: string;
	optional?: boolean;
	placeholder?: string;
};

const NUMBER_PROPS = {
	money: { type: "number", min: 0, step: "0.01", inputMode: "decimal" },
	count: { type: "number", min: 1, step: "1", inputMode: "numeric" },
	quantity: { type: "number", min: 0, step: "0.001", inputMode: "decimal" },
} as const;

export const initialValues = (fields: FieldConfig[]) =>
	Object.fromEntries(
		fields.map((field) => [
			field.name,
			field.defaultValue ?? field.options?.[0]?.value ?? "",
		]),
	);

export function FieldInputs({
	fields,
	values,
	onChange,
}: {
	fields: FieldConfig[];
	values: Record<string, string>;
	onChange: (values: Record<string, string>) => void;
}) {
	return fields.map((field) => {
		const id = `pos-${field.name}`;
		const type = field.type ?? "text";
		const set = (value: string) => onChange({ ...values, [field.name]: value });
		return (
			<div key={field.name} className="grid content-start gap-1.5">
				<Label htmlFor={id}>{field.label}</Label>
				{field.options ? (
					<NativeSelect
						id={id}
						className="w-full"
						value={values[field.name]}
						onChange={(event) => set(event.target.value)}
					>
						{field.options.map((option) => (
							<NativeSelectOption key={option.value} value={option.value}>
								{option.label}
							</NativeSelectOption>
						))}
					</NativeSelect>
				) : (
					<Input
						id={id}
						required={!field.optional}
						placeholder={field.placeholder}
						autoComplete={type === "password" ? "new-password" : undefined}
						{...(type in NUMBER_PROPS
							? NUMBER_PROPS[type as keyof typeof NUMBER_PROPS]
							: { type })}
						value={values[field.name]}
						onChange={(event) => set(event.target.value)}
					/>
				)}
			</div>
		);
	});
}

export type FieldsPayload = {
	fields: FieldConfig[];
	submitLabel: string;
	cancelLabel?: string;
	destructive?: boolean;
	onSubmit: (values: Record<string, string>) => Promise<unknown>;
	/** Runs after this form closed, for example to open the next one. */
	onDone?: () => void;
};

/** A short form, such as "reason" or "counted cash". */
export function FieldsModal({
	payload: { fields, submitLabel, cancelLabel, destructive, onSubmit, onDone },
	close,
}: ModalContentProps<FieldsPayload>) {
	const [values, setValues] = useState<Record<string, string>>(() =>
		initialValues(fields),
	);

	return (
		<ModalForm
			close={close}
			submitLabel={submitLabel}
			cancelLabel={cancelLabel}
			destructive={destructive}
			onSubmit={async () => {
				await onSubmit(values);
				close();
				onDone?.();
			}}
		>
			<div className="grid max-h-[60vh] gap-4 overflow-y-auto p-1">
				<FieldInputs fields={fields} values={values} onChange={setValues} />
			</div>
		</ModalForm>
	);
}
