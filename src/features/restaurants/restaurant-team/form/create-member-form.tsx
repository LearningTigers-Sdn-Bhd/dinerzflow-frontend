import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

const createMemberSchema = z
	.object({
		name: z.string().min(1, "Name is required"),
		email: z.string().email("Invalid email address"),
		phone_number: z.string().optional(),
		role: z.enum(["owner", "admin", "member"]),
		password: z.string().min(6, "Password must be at least 6 characters"),
		password_confirmation: z.string(),
	})
	.refine((data) => data.password === data.password_confirmation, {
		message: "Passwords do not match",
		path: ["password_confirmation"],
	});

type CreateMemberValues = z.infer<typeof createMemberSchema>;

interface CreateMemberFormPayload {
	publicId: string;
	onSubmit: (values: CreateMemberValues) => void | Promise<void>;
}

export function CreateMemberForm({
	payload,
	close,
}: ModalContentProps<CreateMemberFormPayload>) {
	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			phone_number: "",
			role: "member",
			password: "",
			password_confirmation: "",
		} as CreateMemberValues,
		validators: {
			onChange: ({ value }) => {
				const result = createMemberSchema.safeParse(value);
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
		<form
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
			className="space-y-4"
		>
			<form.Field name="name">
				{(field) => (
					<div className="space-y-1">
						<Label htmlFor={field.name}>Name</Label>
						<Input
							id={field.name}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="John Doe"
						/>
						{field.state.meta.errors && (
							<p className="text-xs text-destructive">
								{field.state.meta.errors.join(", ")}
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
							type="email"
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.target.value)}
							placeholder="john@example.com"
						/>
						{field.state.meta.errors && (
							<p className="text-xs text-destructive">
								{field.state.meta.errors.join(", ")}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<div className="grid grid-cols-2 gap-4">
				<form.Field name="phone_number">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Phone Number</Label>
							<Input
								id={field.name}
								value={field.state.value ?? ""}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
								placeholder="+60..."
							/>
						</div>
					)}
				</form.Field>
				<form.Field name="role">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Role</Label>
							<Select
								value={field.state.value}
								onValueChange={(value) =>
									field.handleChange(value as "owner" | "admin" | "member")
								}
							>
								<SelectTrigger className="w-full">
									<SelectValue placeholder="Select a role">
										{field.state.value
											? field.state.value.charAt(0).toUpperCase() +
												field.state.value.slice(1)
											: "Select a role"}
									</SelectValue>
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="owner">Owner</SelectItem>
									<SelectItem value="admin">Admin</SelectItem>
									<SelectItem value="member">Member</SelectItem>
								</SelectContent>
							</Select>
						</div>
					)}
				</form.Field>
			</div>

			<div className="grid grid-cols-2 gap-4">
				<form.Field name="password">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Password</Label>
							<PasswordInput
								id={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
								placeholder="••••••••"
							/>
							{field.state.meta.errors && (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>
				<form.Field name="password_confirmation">
					{(field) => (
						<div className="space-y-1">
							<Label htmlFor={field.name}>Confirm Password</Label>
							<PasswordInput
								id={field.name}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
								placeholder="••••••••"
							/>
							{field.state.meta.errors && (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							)}
						</div>
					)}
				</form.Field>
			</div>

			<div className="flex justify-end gap-2 pt-4">
				<Button type="button" variant="outline" onClick={close}>
					Cancel
				</Button>
				<form.Subscribe
					selector={(state) => [state.canSubmit, state.isSubmitting]}
				>
					{([canSubmit, isSubmitting]) => (
						<Button type="submit" disabled={!canSubmit || isSubmitting}>
							{isSubmitting ? "Creating..." : "Create Member"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
