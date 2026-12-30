import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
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
import { useLoginMutation } from "@/server/api/auth/query";
import { loginSchema } from "@/server/api/auth/schema";
import {
	emptyPermissions,
	permissionsQueryOptions,
	startsAtTill,
} from "@/server/api/permissions";

export function SignInFeature() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [error, setError] = React.useState<string | null>(null);
	const loginMutation = useLoginMutation();

	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		validators: {
			onChange: ({ value }) => {
				const result = loginSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			try {
				await loginMutation.mutateAsync(value);
				toast.success("Signed in successfully!");
				const permissions = await queryClient
					.fetchQuery(permissionsQueryOptions)
					.catch(() => emptyPermissions);
				navigate({ to: startsAtTill(permissions) ? "/pos" : "/dashboard" });
			} catch (_err) {
				setError("Invalid email or password. Please try again.");
			}
		},
	});

	return (
		<div className="flex min-h-screen items-center justify-center p-4">
			<Card className="w-full max-w-md">
				<CardHeader>
					<CardTitle className="text-2xl">Sign In</CardTitle>
					<CardDescription>
						Enter your email below to login to your account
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
											<p className="text-destructive text-xs">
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
										<div className="flex items-center justify-between">
											<Label htmlFor={field.name}>Password</Label>
											<Link
												to="/"
												className="font-medium text-sm underline"
												tabIndex={-1}
											>
												Forgot password?
											</Link>
										</div>
										<PasswordInput
											id={field.name}
											name={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
										/>
										{field.state.meta.errors ? (
											<p className="text-destructive text-xs">
												{field.state.meta.errors.join(", ")}
											</p>
										) : null}
									</div>
								)}
							</form.Field>
						</div>

						{error && (
							<div className="flex items-center gap-2 text-destructive text-sm">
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
										!canSubmit || isSubmitting || loginMutation.isPending
									}
								>
									{isSubmitting || loginMutation.isPending
										? "Signing in..."
										: "Sign In"}
								</Button>
							)}
						</form.Subscribe>
					</form>
				</CardContent>
				<CardFooter className="flex flex-col space-y-4">
					<div className="text-center text-muted-foreground text-sm">
						Don&apos;t have an account?{" "}
						<Link to="/sign-up" className="font-medium underline">
							Sign up
						</Link>
					</div>
				</CardFooter>
			</Card>
		</div>
	);
}
