import { useForm } from "@tanstack/react-form";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumberInput } from "@/components/ui/number-input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
	type Voucher,
	type VoucherFormValues,
	voucherFormSchema,
} from "@/server/api/vouchers/schema";

interface VoucherFormPayload {
	initialData?: Voucher;
	onSubmit: (values: VoucherFormValues) => void | Promise<void>;
}

const voucherTypeLabels: Record<VoucherFormValues["voucher_type"], string> = {
	percentage: "Percentage (%)",
	fixed: "Fixed Amount",
	free_items: "Free Items",
};

export function VoucherForm({
	payload,
	close,
}: ModalContentProps<VoucherFormPayload>) {
	const form = useForm({
		defaultValues: {
			name: payload.initialData?.name ?? "",
			code: payload.initialData?.code ?? "",
			description: payload.initialData?.description ?? "",
			voucher_type: payload.initialData?.voucher_type ?? "percentage",
			value: payload.initialData?.value
				? Number(payload.initialData.value)
				: undefined,
			active_status: payload.initialData?.active_status ?? true,
			valid_from: payload.initialData?.valid_from
				? new Date(payload.initialData.valid_from).toISOString().slice(0, 16)
				: "",
			valid_until: payload.initialData?.valid_until
				? new Date(payload.initialData.valid_until).toISOString().slice(0, 16)
				: "",
			is_limited: payload.initialData?.is_limited ?? false,
			count_limit: payload.initialData?.count_limit ?? undefined,
			max_redemption: payload.initialData?.max_redemption ?? 1,
		} as VoucherFormValues,
		validators: {
			onChange: ({ value }) => {
				const result = voucherFormSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			const submissionValue = { ...value };
			if (submissionValue.voucher_type === "free_items") {
				submissionValue.value = null;
			}
			if (!submissionValue.is_limited) {
				submissionValue.count_limit = null;
			}
			// Convert local datetime strings to ISO for the backend
			if (submissionValue.valid_from) {
				submissionValue.valid_from = new Date(
					submissionValue.valid_from,
				).toISOString();
			}
			if (submissionValue.valid_until) {
				submissionValue.valid_until = new Date(
					submissionValue.valid_until,
				).toISOString();
			}
			await payload.onSubmit(submissionValue);
		},
	});

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="space-y-4"
		>
			{/* Name */}
			<form.Field name="name">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Name</Label>
						<Input
							id={field.name}
							name={field.name}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="e.g. Summer Discount"
						/>
					</div>
				)}
			</form.Field>

			{/* Code */}
			<form.Field name="code">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Code</Label>
						<Input
							id={field.name}
							name={field.name}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value.toUpperCase())}
							placeholder="e.g. SUMMER2026"
						/>
					</div>
				)}
			</form.Field>

			{/* Description */}
			<form.Field name="description">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Description</Label>
						<Textarea
							id={field.name}
							name={field.name}
							value={field.state.value ?? ""}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="Describe what this voucher offers..."
						/>
					</div>
				)}
			</form.Field>

			{/* Grid: Type and Value */}
			<div className="grid grid-cols-2 gap-4">
				<form.Field name="voucher_type">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Type</Label>
							<Select
								value={field.state.value}
								onValueChange={(
									value: VoucherFormValues["voucher_type"] | null,
								) => {
									if (value) field.handleChange(value);
								}}
							>
								<SelectTrigger id={field.name} className="w-full">
									<SelectValue placeholder="Select type">
										{field.state.value
											? voucherTypeLabels[field.state.value]
											: "Select type"}
									</SelectValue>
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="percentage">Percentage (%)</SelectItem>
									<SelectItem value="fixed">Fixed Amount</SelectItem>
									<SelectItem value="free_items">Free Items</SelectItem>
								</SelectContent>
							</Select>
						</div>
					)}
				</form.Field>

				<form.Subscribe selector={(state) => state.values.voucher_type}>
					{(voucherType) => (
						<div className="space-y-1">
							<Label>
								{voucherType === "percentage"
									? "Value (%)"
									: voucherType === "fixed"
										? "Value (RM)"
										: "Value"}
							</Label>
							{voucherType !== "free_items" ? (
								<form.Field name="value">
									{(field) => (
										<NumberInput
											id={field.name}
											variant="float"
											step={0.01}
											min={0}
											value={field.state.value ?? undefined}
											onChange={field.handleChange}
										/>
									)}
								</form.Field>
							) : (
								<div className="h-8 flex items-center text-sm text-muted-foreground px-3 border rounded-lg bg-muted/50 cursor-not-allowed border-input">
									Not applicable
								</div>
							)}
						</div>
					)}
				</form.Subscribe>
			</div>

			{/* Grid: Dates */}
			<div className="grid grid-cols-2 gap-4">
				<form.Field name="valid_from">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Start From</Label>
							<Input
								id={field.name}
								type="datetime-local"
								value={field.state.value ?? ""}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</div>
					)}
				</form.Field>

				<form.Field name="valid_until">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Finish Until</Label>
							<Input
								id={field.name}
								type="datetime-local"
								value={field.state.value ?? ""}
								onChange={(e) => field.handleChange(e.target.value)}
							/>
						</div>
					)}
				</form.Field>
			</div>

			{/* Redemption Limits Section */}
			<div className="space-y-4 border-t pt-4 mt-4">
				<form.Field name="is_limited">
					{(field) => (
						<div className="flex items-center gap-2 h-9">
							<Switch
								id={field.name}
								checked={!field.state.value}
								onCheckedChange={(checked) => field.handleChange(!checked)}
							/>
							<Label htmlFor={field.name}>Unlimited redemptions</Label>
						</div>
					)}
				</form.Field>

				<form.Subscribe selector={(state) => state.values.is_limited}>
					{(isLimited) => (
						<div className="grid grid-cols-2 gap-4">
							{isLimited && (
								<form.Field name="count_limit">
									{(field) => (
										<div className="space-y-1">
											<Label htmlFor={field.name}>Total Vouchers</Label>
											<NumberInput
												id={field.name}
												variant="int"
												min={1}
												value={field.state.value ?? undefined}
												onChange={field.handleChange}
												placeholder="e.g. 100"
											/>
										</div>
									)}
								</form.Field>
							)}

							<form.Field name="max_redemption">
								{(field) => (
									<div className={cn("space-y-1", !isLimited && "col-span-2")}>
										<Label htmlFor={field.name}>Max Redemption per User</Label>
										<NumberInput
											id={field.name}
											variant="int"
											min={1}
											value={field.state.value}
											onChange={field.handleChange}
										/>
									</div>
								)}
							</form.Field>
						</div>
					)}
				</form.Subscribe>
			</div>

			{/* Active Status */}
			<form.Field name="active_status">
				{(field) => (
					<div className="flex items-center gap-2 pt-2 border-t mt-4 pt-4">
						<Switch
							id={field.name}
							checked={field.state.value}
							onCheckedChange={field.handleChange}
						/>
						<Label htmlFor={field.name}>Active Status</Label>
					</div>
				)}
			</form.Field>

			<div className="flex justify-end gap-2 pt-4">
				<Button type="button" variant="outline" onClick={close}>
					Cancel
				</Button>
				<form.Subscribe
					selector={(state) => [state.canSubmit, state.isSubmitting]}
				>
					{([canSubmit, isSubmitting]) => (
						<Button type="submit" disabled={!canSubmit || isSubmitting}>
							{isSubmitting
								? "Saving..."
								: payload.initialData
									? "Update Voucher"
									: "Create Voucher"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
