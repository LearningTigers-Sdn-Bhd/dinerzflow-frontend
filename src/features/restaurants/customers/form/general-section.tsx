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
import type { CustomerFormValues } from "@/server/api/customers/schema";
import { withForm } from "./form-context";

const genderLabels: Record<
	NonNullable<CustomerFormValues["gender"]>,
	string
> = {
	male: "Male",
	female: "Female",
	other: "Other",
};

export const GeneralSection = withForm({
	defaultValues: {} as CustomerFormValues,
	render: function RenderGeneral({ form }) {
		return (
			<div className="space-y-4">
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
								placeholder="John Doe"
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-destructive text-xs">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>

				{/* Email */}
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
								onChange={(e) => field.handleChange(e.target.value || null)}
								placeholder="customer@example.com"
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-destructive text-xs">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>

				{/* Phone */}
				<form.Field name="phone">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Phone</Label>
							<Input
								id={field.name}
								name={field.name}
								type="tel"
								value={field.state.value ?? ""}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value || null)}
								placeholder="+60 12-345 6789"
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-destructive text-xs">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>

				{/* Birth Date */}
				<form.Field name="birth_date">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Birth Date</Label>
							<Input
								id={field.name}
								name={field.name}
								type="date"
								value={field.state.value ?? ""}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value || null)}
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-destructive text-xs">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>

				{/* Gender and Age grid */}
				<div className="grid grid-cols-2 gap-4">
					{/* Gender */}
					<form.Field name="gender">
						{(field) => (
							<div className="space-y-1">
								<Label htmlFor={field.name}>Gender</Label>
								<Select
									value={field.state.value ?? null}
									onValueChange={(
										value: CustomerFormValues["gender"] | null,
									) => {
										field.handleChange(value ?? null);
									}}
								>
									<SelectTrigger id={field.name} className="w-full">
										<SelectValue placeholder="Select gender">
											{field.state.value
												? genderLabels[
														field.state.value as NonNullable<
															CustomerFormValues["gender"]
														>
													]
												: "Select gender"}
										</SelectValue>
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="male">Male</SelectItem>
										<SelectItem value="female">Female</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
								{field.state.meta.errors.length > 0 && (
									<p className="text-destructive text-xs">
										{field.state.meta.errors.join(", ")}
									</p>
								)}
							</div>
						)}
					</form.Field>

					{/* Age */}
					<form.Field name="age">
						{(field) => (
							<div className="space-y-1">
								<Label htmlFor={field.name}>Age</Label>
								<NumberInput
									id={field.name}
									variant="int"
									min={1}
									max={120}
									value={field.state.value ?? undefined}
									onChange={(v) => field.handleChange(v || null)}
								/>
								{field.state.meta.errors.length > 0 && (
									<p className="text-destructive text-xs">
										{field.state.meta.errors.join(", ")}
									</p>
								)}
							</div>
						)}
					</form.Field>
				</div>
			</div>
		);
	},
});
