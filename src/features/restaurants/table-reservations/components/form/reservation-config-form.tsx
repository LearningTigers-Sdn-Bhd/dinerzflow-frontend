import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { ConfigTimePicker } from "../inputs/config-time-picker";

// ── Context & Hook Setup ───────────────────────────────────────────────────────

const {
	fieldContext,
	useFieldContext: useReservationConfigFieldContext,
	formContext,
	useFormContext: useReservationConfigFormContext,
} = createFormHookContexts();

export { useReservationConfigFieldContext, useReservationConfigFormContext };

// ── Smart Field Components ─────────────────────────────────────────────────────

/**
 * Time Picker Field (Configuration specific)
 */
function TimeField({ label, disabled }: { label: string; disabled?: boolean }) {
	const field = useReservationConfigFieldContext<string>();
	return (
		<div className="space-y-1">
			<Label htmlFor={field.name} className="text-xs">
				{label}
			</Label>
			<ConfigTimePicker
				value={field.state.value}
				onValueChange={field.handleChange}
				disabled={disabled}
			/>
			{field.state.meta.errors.length > 0 && (
				<p className="text-[10px] text-destructive">
					{field.state.meta.errors.join(", ")}
				</p>
			)}
		</div>
	);
}

/**
 * Duration Field (Steps by 15)
 */
function DurationField({ label }: { label: string }) {
	const field = useReservationConfigFieldContext<number>();
	return (
		<div className="bg-muted/20 p-3 rounded-lg border flex items-center justify-between gap-4">
			<div className="space-y-0.5">
				<Label className="text-[11px] font-bold uppercase text-muted-foreground">
					{label}
				</Label>
				<p className="text-[10px] text-muted-foreground leading-none">
					Minutes per booking
				</p>
			</div>
			<NumberInput
				variant="int"
				min={15}
				max={240}
				step={15}
				value={field.state.value}
				onChange={(v) => field.handleChange(v)}
				className="bg-background w-24 h-8 text-xs"
			/>
		</div>
	);
}

/**
 * Toggle Field (Breakfast active)
 */
function ToggleField({ label }: { label: string }) {
	const field = useReservationConfigFieldContext<boolean>();
	return (
		<div className="flex items-center gap-2 bg-muted/50 px-2 py-1 rounded-md border">
			<Checkbox
				id={field.name}
				checked={field.state.value}
				onCheckedChange={(checked) => field.handleChange(checked === true)}
				className="size-3.5"
			/>
			<Label
				htmlFor={field.name}
				className="text-[10px] font-semibold cursor-pointer uppercase"
			>
				{label}
			</Label>
		</div>
	);
}

// ── Exported Composite Hook ───────────────────────────────────────────────────

export const { useAppForm, withForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {
		Time: TimeField,
		Duration: DurationField,
		Toggle: ToggleField,
	},
	formComponents: {},
});
