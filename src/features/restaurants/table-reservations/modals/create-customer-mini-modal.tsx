import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { customersKeys } from "@/server/api/customers";
import { createCustomerFn } from "@/server/api/customers/functions";
import type { Customer } from "@/server/api/customers/schema";
import {
	type CustomerFormOutput,
	customerFormSchema,
} from "@/server/api/customers/schema";

export interface CreateCustomerMiniModalPayload {
	restaurantId: string;
	onCreated: (customer: Customer) => void;
}

export function CreateCustomerMiniModal({
	payload,
	close,
}: ModalContentProps<CreateCustomerMiniModalPayload>) {
	const queryClient = useQueryClient();
	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			phone: "",
		} as CustomerFormOutput,
		validators: {
			onChange: customerFormSchema,
		},
		onSubmit: async ({ value }) => {
			try {
				const result = await createCustomerFn({
					data: { restaurantId: payload.restaurantId, values: value },
				});
				await queryClient.invalidateQueries({
					queryKey: customersKeys.forCustomerField(payload.restaurantId),
				});
				toast.success("Customer created");
				payload.onCreated(result.data);
			} catch {
				toast.error("Failed to create customer");
			}
		},
	});

	return (
		<form action={form.handleSubmit} className="space-y-4 pt-4">
			<form.Field name="name">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>
							Name <span className="text-destructive">*</span>
						</Label>
						<Input
							id={field.name}
							name={field.name}
							value={field.state.value ?? ""}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="Full name"
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors
									.map((e) => (typeof e === "string" ? e : e?.message))
									.filter(Boolean)
									.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="phone">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Phone</Label>
						<Input
							id={field.name}
							name={field.name}
							value={field.state.value ?? ""}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="+60 12-345 6789"
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors
									.map((e) => (typeof e === "string" ? e : e?.message))
									.filter(Boolean)
									.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="email">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Email</Label>
						<Input
							id={field.name}
							name={field.name}
							type="email"
							value={field.state.value ?? ""}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="customer@example.com"
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors
									.map((e) => (typeof e === "string" ? e : e?.message))
									.filter(Boolean)
									.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Subscribe
				selector={(state) => [state.canSubmit, state.isSubmitting]}
			>
				{([canSubmit, isSubmitting]) => (
					<div className="flex items-center justify-end gap-2 pt-4">
						<Button type="button" variant="outline" onClick={close}>
							Cancel
						</Button>
						<Button type="submit" disabled={!canSubmit || isSubmitting}>
							{isSubmitting ? "Creating..." : "Create Customer"}
						</Button>
					</div>
				)}
			</form.Subscribe>
		</form>
	);
}
