import { useForm } from "@tanstack/react-form";
import { User } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ImageUploadInput, useImageUpload } from "@/components/image-handler";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useSessionQuery } from "@/server/api/auth/query";
import { useUpdateProfileImageMutation } from "@/server/api/profile/query";

const profileSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	image: z.union([z.string(), z.instanceof(File)]),
});

export default function ProfileFeature() {
	const { data: user } = useSessionQuery();
	const { upload } = useImageUpload();
	const updateImageMutation = useUpdateProfileImageMutation();

	const form = useForm({
		defaultValues: {
			name: user?.name || "",
			image: (user?.image_token || "") as string | File,
		},
		validators: {
			onChange: ({ value }) => {
				const result = profileSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			try {
				let finalToken =
					typeof value.image === "string"
						? value.image
						: user?.image_token || "";

				// 1. If it's a new File, upload it now
				if (value.image instanceof File) {
					const { token } = await upload(value.image, {
						folder: "profiles",
						slug: user?.id || "unknown",
					});
					finalToken = token;
				}

				// 2. Update Rails backend if the token changed
				if (finalToken !== (user?.image_token || "")) {
					await updateImageMutation.mutateAsync(finalToken);
				}

				// TODO: Add name update mutation here
				toast.success("Profile updated successfully");

				// Reset form with the final values to clear the dirty state
				form.reset({
					name: value.name,
					image: finalToken,
				});
			} catch (error) {
				console.error("Profile update error:", error);
				toast.error("Failed to update profile");
			}
		},
	});

	return (
		<div className="space-y-8">
			<Heading
				title="Profile"
				description="Update your personal information and contact details."
				icon={User}
			/>

			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<Card className="rounded-lg border-border bg-card">
					<CardHeader className="pb-4">
						<CardTitle className="text-lg">Personal Information</CardTitle>
						<CardDescription className="text-sm">
							These details will be used across the platform.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-6 pt-0 pb-8">
						<form.Field name="image">
							{(field) => (
								<ImageUploadInput
									value={field.state.value}
									onChange={(file) => field.handleChange(file)}
									loading={form.state.isSubmitting}
								/>
							)}
						</form.Field>

						<form.Field name="name">
							{(field) => (
								<div className="grid gap-2">
									<Label htmlFor={field.name} className="text-sm">
										Full Name
									</Label>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="Your name"
										className="rounded-lg"
									/>
									{field.state.meta.errors ? (
										<p className="text-xs text-destructive">
											{field.state.meta.errors.join(", ")}
										</p>
									) : null}
								</div>
							)}
						</form.Field>

						<div className="grid gap-2">
							<Label htmlFor="email" className="text-sm">
								Email Address
							</Label>
							<Input
								id="email"
								type="email"
								defaultValue={user?.email}
								disabled
								className="rounded-lg bg-muted/50"
							/>
							<p className="text-[0.8rem] text-muted-foreground">
								Email cannot be changed currently.
							</p>
						</div>

						<form.Subscribe
							selector={(state) => [
								state.canSubmit,
								state.isSubmitting,
								state.isDirty,
							]}
						>
							{([canSubmit, isSubmitting, isDirty]) => (
								<div className="flex justify-end pt-4">
									<Button
										type="submit"
										disabled={!canSubmit || isSubmitting || !isDirty}
										className="rounded-lg"
									>
										{isSubmitting ? (
											<>
												<Spinner className="mr-2 h-4 w-4" /> Saving...
											</>
										) : (
											"Save Changes"
										)}
									</Button>
								</div>
							)}
						</form.Subscribe>
					</CardContent>
				</Card>
			</form>
		</div>
	);
}
