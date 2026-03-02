import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { RestaurantFormValues } from "@/server/api/restaurants/schema";
import { withForm } from "./form-context";

export const GeneralSection = withForm({
	defaultValues: {} as RestaurantFormValues,
	props: {
		isEdit: false as boolean,
	},
	render: function RenderGeneral({ form, isEdit }) {
		return (
			<div className="space-y-4">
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

				{isEdit && (
					<form.Field name="slug">
						{(field) => (
							<div className="space-y-1">
								<Label htmlFor={field.name}>Slug (Auto-generated)</Label>
								<Input
									id={field.name}
									name={field.name}
									value={field.state.value ?? ""}
									disabled
									className="bg-muted cursor-not-allowed"
								/>
							</div>
						)}
					</form.Field>
				)}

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
								className="min-h-[120px]"
							/>
							{field.state.meta.errors ? (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							) : null}
						</div>
					)}
				</form.Field>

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

				<form.Field name="active_status">
					{(field) => (
						<div className="flex items-center gap-2 pt-2">
							<Switch
								id={field.name}
								checked={field.state.value}
								onCheckedChange={field.handleChange}
							/>
							<Label htmlFor={field.name}>Activity (Active/Inactive)</Label>
						</div>
					)}
				</form.Field>
			</div>
		);
	},
});
