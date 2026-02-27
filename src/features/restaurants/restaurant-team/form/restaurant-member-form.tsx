import { useForm } from "@tanstack/react-form";
import type { ModalContentProps } from "@/components/modal/modal-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	type RestaurantMember,
	restaurantMemberFormSchema,
} from "@/server/api/restaurant-team/schema";
import { FetchUsersSelectInput } from "./fetch-users-select-input";

interface RestaurantMemberFormPayload {
	publicId: string;
	initialData?: RestaurantMember;
	isSystemStaff?: boolean;
	onSubmit: (values: { email: string; role: string }) => void | Promise<void>;
}

export function RestaurantMemberForm({
	payload,
	close,
}: ModalContentProps<RestaurantMemberFormPayload>) {
	const { isSystemStaff = false } = payload;
	const form = useForm({
		defaultValues: {
			email: payload.initialData?.user_details.email ?? "",
			role: payload.initialData?.role ?? "member",
		},
		validators: {
			onChange: ({ value }) => {
				const result = restaurantMemberFormSchema.safeParse(value);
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
			<div className="space-y-2">
				<form.Field name="email">
					{(field) => (
						<>
							{payload.initialData ? (
								<div className="space-y-1">
									<Label htmlFor={field.name}>User Email</Label>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										disabled
									/>
								</div>
							) : (
								<FetchUsersSelectInput
									restaurantId={payload.publicId}
									onSelect={(user) => field.handleChange(user.email)}
								/>
							)}
							{field.state.meta.errors ? (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							) : null}
						</>
					)}
				</form.Field>
			</div>

			<div className="space-y-2">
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
									{isSystemStaff && (
										<SelectItem value="owner">Owner</SelectItem>
									)}
									<SelectItem value="admin">Admin</SelectItem>
									<SelectItem value="member">Member</SelectItem>
								</SelectContent>
							</Select>
							{field.state.meta.errors ? (
								<p className="text-xs text-destructive">
									{field.state.meta.errors.join(", ")}
								</p>
							) : null}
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
							{isSubmitting
								? "Saving..."
								: payload.initialData
									? "Update Role"
									: "Add Member"}
						</Button>
					)}
				</form.Subscribe>
			</div>
		</form>
	);
}
