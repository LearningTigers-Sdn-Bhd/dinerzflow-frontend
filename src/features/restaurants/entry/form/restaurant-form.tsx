import { useForm } from "@tanstack/react-form";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
	type Restaurant,
	type RestaurantFormOutput,
	type RestaurantFormValues,
	restaurantFormSchema,
} from "@/server/api/restaurants/schema";

interface RestaurantFormPayload {
	initialData?: Restaurant;
	onSubmit: (values: RestaurantFormOutput) => void | Promise<void>;
}

export function RestaurantForm({
	payload,
	close,
}: ModalContentProps<RestaurantFormPayload>) {
	const form = useForm({
		defaultValues: {
			name: payload.initialData?.name ?? "",
			slug: payload.initialData?.slug ?? "",
			description: payload.initialData?.description ?? "",
			active_status: payload.initialData?.active_status ?? true,
			webhook_url: payload.initialData?.webhook_url ?? "",
		} as RestaurantFormValues,
		validators: {
			onChange: ({ value }) => {
				const result = restaurantFormSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			const validatedValue = restaurantFormSchema.parse(value);
			await payload.onSubmit(validatedValue);
		},
	});

	return (
		<form action={form.handleSubmit} className="space-y-4">
			<div className="space-y-2">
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
								placeholder="My Business Location"
							/>
							{field.state.meta.errors ? (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							) : null}
						</div>
					)}
				</form.Field>
			</div>

			<div className="space-y-2">
				<form.Field name="slug">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Slug</Label>
							<Input
								id={field.name}
								name={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
								placeholder="my-business-location"
							/>
							{field.state.meta.errors ? (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							) : null}
						</div>
					)}
				</form.Field>
			</div>

			<div className="space-y-2">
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
								placeholder="Brief description of the location..."
							/>
							{field.state.meta.errors ? (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							) : null}
						</div>
					)}
				</form.Field>
			</div>

			<div className="space-y-2">
				<form.Field name="webhook_url">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Webhook URL</Label>
							<Input
								id={field.name}
								name={field.name}
								value={field.state.value ?? ""}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
								placeholder="https://api.example.com/webhook"
							/>
							{field.state.meta.errors ? (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							) : null}
						</div>
					)}
				</form.Field>
			</div>

			<form.Field name="active_status">
				{(field) => (
					<div className="flex items-center gap-2">
						<Switch
							id={field.name}
							checked={field.state.value}
							onCheckedChange={field.handleChange}
						/>
						<Label htmlFor={field.name}>Activity (Active/Inactive)</Label>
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
									? "Update"
									: "Create"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
