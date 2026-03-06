import { useForm } from "@tanstack/react-form";
import { Info } from "lucide-react";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDimensions } from "@/lib/dimension-converter";
import {
	type SectionFormOutput,
	sectionFormSchema,
} from "@/server/api/table-planning/schema";

interface AddSectionModalPayload {
	initialData?: { name: string; width?: number; height?: number };
	onSubmit: (values: SectionFormOutput) => Promise<void>;
}

export function AddSectionModal({
	payload,
}: ModalContentProps<AddSectionModalPayload>) {
	const form = useForm({
		defaultValues: {
			name: payload.initialData?.name ?? "",
			width: payload.initialData?.width ?? 800,
			height: payload.initialData?.height ?? 600,
		} as SectionFormOutput,
		validators: {
			onChange: ({ value }) => {
				const result = sectionFormSchema.safeParse(value);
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

	const widthValue = form.getFieldValue("width") ?? 800;
	const heightValue = form.getFieldValue("height") ?? 600;
	const widthDims = formatDimensions(widthValue);
	const heightDims = formatDimensions(heightValue);

	return (
		<form action={form.handleSubmit} className="space-y-4 pt-4">
			<form.Field name="name">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Section Name</Label>
						<Input
							id={field.name}
							name={field.name}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="e.g. Main Hall, Terrace"
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-xs text-destructive">
								{field.state.meta.errors.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<div className="flex items-end gap-3">
				<div className="flex-1 space-y-1">
					<Label htmlFor="width">Width (px)</Label>
					<form.Field name="width">
						{(field) => (
							<div>
								<NumberInput
									id="width"
									variant="int"
									min={100}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={field.handleChange}
								/>
								{field.state.meta.errors.length > 0 && (
									<p className="text-xs text-destructive mt-1">
										{field.state.meta.errors.join(", ")}
									</p>
								)}
							</div>
						)}
					</form.Field>
				</div>

				<div className="flex-1 space-y-1">
					<Label htmlFor="height">Height (px)</Label>
					<form.Field name="height">
						{(field) => (
							<div>
								<NumberInput
									id="height"
									variant="int"
									min={100}
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={field.handleChange}
								/>
								{field.state.meta.errors.length > 0 && (
									<p className="text-xs text-destructive mt-1">
										{field.state.meta.errors.join(", ")}
									</p>
								)}
							</div>
						)}
					</form.Field>
				</div>

				<TooltipProvider delay={200}>
					<Tooltip>
						<TooltipTrigger
							render={
								<button
									type="button"
									className="p-2 text-muted-foreground hover:text-foreground transition-colors"
									aria-label="Canvas size help"
								>
									<Info className="size-4" />
								</button>
							}
						/>
						<TooltipContent side="right" className="max-w-xs">
							<div className="space-y-2 text-sm">
								<p className="font-medium">Canvas size in physical units</p>
								<div>
									<p className="text-xs text-muted-foreground">Width:</p>
									<p>
										{widthValue}px ≈ {widthDims.cm}cm · {widthDims.in}in ·{" "}
										{widthDims.m}m
									</p>
								</div>
								<div>
									<p className="text-xs text-muted-foreground">Height:</p>
									<p>
										{heightValue}px ≈ {heightDims.cm}cm · {heightDims.in}in ·{" "}
										{heightDims.m}m
									</p>
								</div>
								<p className="text-xs text-muted-foreground mt-2">
									Based on 96 DPI screen
								</p>
							</div>
						</TooltipContent>
					</Tooltip>
				</TooltipProvider>
			</div>

			<div className="flex justify-end pt-4">
				<form.Subscribe
					selector={(state) => [state.canSubmit, state.isSubmitting]}
				>
					{([canSubmit, isSubmitting]) => (
						<Button type="submit" disabled={!canSubmit || isSubmitting}>
							{isSubmitting
								? "Saving..."
								: payload.initialData
									? "Update Section"
									: "Create Section"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
