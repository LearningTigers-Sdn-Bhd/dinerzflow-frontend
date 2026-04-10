import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { useForm } from "@tanstack/react-form";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import { Switch } from "@/components/ui/switch";
import {
	type TableFormOutput,
	tableFormSchema,
} from "@/server/api/table-planning/schema";

const TABLE_SHAPES = [
	{
		value: "small",
		label: "Square",
		icon: (
			<svg
				viewBox="0 0 48 48"
				width="40"
				height="40"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeDasharray="4 3"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<rect x="6" y="6" width="36" height="36" rx="4" />
			</svg>
		),
	},
	{
		value: "long",
		label: "Rectangle",
		icon: (
			<svg
				viewBox="0 0 64 40"
				width="56"
				height="36"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeDasharray="4 3"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				<rect x="4" y="6" width="56" height="28" rx="4" />
			</svg>
		),
	},
	{
		value: "circle",
		label: "Circle",
		icon: (
			<svg
				viewBox="0 0 48 48"
				width="40"
				height="40"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeDasharray="4 3"
				strokeLinecap="round"
				aria-hidden="true"
			>
				<circle cx="24" cy="24" r="18" />
			</svg>
		),
	},
] as const;

interface AddTableModalPayload {
	initialData?: TableFormOutput;
	onSubmit: (values: TableFormOutput) => Promise<void>;
}

export function AddTableModal({
	payload,
}: ModalContentProps<AddTableModalPayload>) {
	const form = useForm({
		defaultValues: {
			table_number: payload.initialData?.table_number ?? "",
			capacity: payload.initialData?.capacity ?? 4,
			shape: payload.initialData?.shape ?? "small",
			pos_x: payload.initialData?.pos_x ?? 100,
			pos_y: payload.initialData?.pos_y ?? 100,
			maintenance_status: payload.initialData?.maintenance_status ?? false,
		} as TableFormOutput,
		validators: {
			onChange: ({ value }) => {
				const result = tableFormSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			await payload.onSubmit(value);
		},
	});

	return (
		<form action={form.handleSubmit} className="space-y-4 pt-4">
			<form.Field name="table_number">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Table Number</Label>
						<Input
							id={field.name}
							name={field.name}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="e.g. T1"
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="capacity">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Capacity</Label>
						<NumberInput
							id={field.name}
							variant="int"
							min={1}
							value={field.state.value}
							onChange={field.handleChange}
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="shape">
				{(field) => (
					<div className="space-y-1">
						<Label>Table Shape</Label>
						<RadioGroupPrimitive
							value={field.state.value}
							onValueChange={(value) => {
								if (value)
									field.handleChange(value as TableFormOutput["shape"]);
							}}
							className="flex gap-2"
						>
							{TABLE_SHAPES.map((shape) => (
								<RadioPrimitive.Root
									key={shape.value}
									value={shape.value}
									aria-label={shape.label}
									className="group/shape-radio flex flex-1 cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-border bg-background px-3 py-3 text-muted-foreground outline-none transition-colors hover:border-ring hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-checked:border-primary data-checked:bg-primary/5 data-checked:text-primary"
								>
									{shape.icon}
									<span className="font-medium text-xs">{shape.label}</span>
								</RadioPrimitive.Root>
							))}
						</RadioGroupPrimitive>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="maintenance_status">
				{(field) => (
					<div className="flex items-center justify-between rounded-lg border p-3">
						<div className="space-y-0.5">
							<Label htmlFor={field.name} className="font-medium text-sm">
								Maintenance Mode
							</Label>
							<p className="text-muted-foreground text-xs">
								Mark this table as under maintenance
							</p>
						</div>
						<Switch
							id={field.name}
							checked={field.state.value}
							onCheckedChange={field.handleChange}
						/>
					</div>
				)}
			</form.Field>

			<div className="flex justify-end pt-4">
				<form.Subscribe
					selector={(state) => [state.canSubmit, state.isSubmitting]}
				>
					{([canSubmit, isSubmitting]) => (
						<Button type="submit" disabled={!canSubmit || isSubmitting}>
							{isSubmitting
								? "Saving..."
								: payload.initialData
									? "Update Table"
									: "Add Table"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
