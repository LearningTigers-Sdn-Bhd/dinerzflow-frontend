import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { useRegisterMutation } from "@/server/api/auth/query";
import { registerSchema } from "@/server/api/auth/schema";

export function SignUpFeature() {
	const navigate = useNavigate();
	const [error, setError] = React.useState<string | null>(null);
	const registerMutation = useRegisterMutation();

	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
			password_confirmation: "",
		},
		validators: {
			onChange: ({ value }) => {
				const result = registerSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			try {
				await registerMutation.mutateAsync(value);
				toast.success("Account created successfully!");
				navigate({ to: "/dashboard" });
			} catch (_err) {
				setError(
					"Registration failed. Please check your details and try again.",
				);
			}
		},
	});

	return (
		<div className="flex min-h-screen items-center justify-center p-4">
			<Card className="w-full max-w-md">
				<CardHeader>
					<CardTitle className="text-2xl">Create an account</CardTitle>
					<CardDescription>
						Enter your details to register for DinerzFlow
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="space-y-4"
					>
						<div className="space-y-2">
							<form.Field name="name">
								{(field) => (
									<div className="space-y-1">
										<Label htmlFor={field.name}>Full Name</Label>
										<Input
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											placeholder="John Doe"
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
							<form.Field name="email">
								{(field) => (
									<div className="space-y-1">
										<Label htmlFor={field.name}>Email</Label>
										<Input
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											type="email"
											placeholder="m@example.com"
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
							<form.Field name="password">
								{(field) => (
									<div className="space-y-1">
										<Label htmlFor={field.name}>Password</Label>
										<PasswordInput
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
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
							<form.Field name="password_confirmation">
								{(field) => (
									<div className="space-y-1">
										<Label htmlFor={field.name}>Confirm Password</Label>
										<PasswordInput
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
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

						{error && (
							<div className="flex items-center gap-2 text-sm text-destructive">
								<AlertCircle className="h-4 w-4" />
								<span>{error}</span>
							</div>
						)}

						<form.Subscribe
							selector={(state) => [state.canSubmit, state.isSubmitting]}
						>
							{([canSubmit, isSubmitting]) => (
								<Button
									type="submit"
									className="w-full"
									disabled={
										!canSubmit || isSubmitting || registerMutation.isPending
									}
								>
									{isSubmitting || registerMutation.isPending
										? "Creating account..."
										: "Create Account"}
								</Button>
							)}
						</form.Subscribe>
					</form>
				</CardContent>
				<CardFooter className="flex flex-col space-y-4">
					<div className="text-sm text-center text-muted-foreground">
						Already have an account?{" "}
						<Link to="/sign-in" className="font-medium underline">
							Sign in
						</Link>
					</div>
				</CardFooter>
			</Card>
		</div>
	);
}
