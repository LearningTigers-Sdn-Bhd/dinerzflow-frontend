import { useForm } from "@tanstack/react-form";
import { ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import {
	type UpdatePosConfig,
	updatePosConfigSchema,
} from "@/server/api/pos-integrations";
import { usePosIntegrationContext } from "../context-provider";
import { usePosPermissions } from "../hooks/use-pos-permissions";
import { usePosConfigMutation } from "../hooks/use-pos-sync";

const POS_BRAND_OPTIONS = [
	{ label: "Eats365", value: "eats365" },
	{ label: "AI Order Pos", value: "ai-order-pos" },
	{ label: "Xilnex", value: "xilnex" },
	{ label: "Loyverse", value: "loyverse" },
] as const;

function getPosBrandLabel(value: string) {
	return (
		POS_BRAND_OPTIONS.find((option) => option.value === value)?.label ||
		"Select brand"
	);
}

export function PosConfigForm() {
	const { config, restaurantId } = usePosIntegrationContext();
	const mutation = usePosConfigMutation(restaurantId);
	const { canUpdate } = usePosPermissions(restaurantId);

	const form = useForm({
		defaultValues: {
			brand_name:
				(config.brand_name as UpdatePosConfig["brand_name"]) || "loyverse",
			access_token: "",
		},
		validators: {
			onChange: ({ value }) => {
				const result = updatePosConfigSchema.safeParse(value);
				if (result.success) return undefined;

				const fields: Record<string, string[]> = {};
				for (const issue of result.error.issues) {
					const path = issue.path.join(".");
					if (!path) continue;
					fields[path] = [...(fields[path] ?? []), issue.message];
				}

				return {
					form: undefined,
					fields,
				};
			},
		},
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	return (
		<Card className="max-w-2xl">
			<CardHeader>
				<CardTitle>Configuration</CardTitle>
				<CardDescription>
					Update your POS connection details. Changes are verified before
					saving.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						void form.handleSubmit();
					}}
					className="space-y-4"
				>
					<form.Field name="brand_name">
						{(field) => (
							<Field>
								<FieldLabel>POS Brand</FieldLabel>
								<FieldContent>
									<DropdownMenu>
										<DropdownMenuTrigger
											render={
												<Button
													variant="outline"
													className="w-full justify-between font-normal"
													disabled={!canUpdate}
												>
													{getPosBrandLabel(field.state.value)}
													<ChevronDown className="ml-2 size-4 opacity-50" />
												</Button>
											}
										/>
										<DropdownMenuContent className="min-w-[var(--anchor-width)]">
											<DropdownMenuRadioGroup
												value={field.state.value}
												onValueChange={(value) =>
													field.handleChange(
														value as UpdatePosConfig["brand_name"],
													)
												}
											>
												{POS_BRAND_OPTIONS.map((option) => (
													<DropdownMenuRadioItem
														key={option.value}
														value={option.value}
													>
														{option.label}
													</DropdownMenuRadioItem>
												))}
											</DropdownMenuRadioGroup>
										</DropdownMenuContent>
									</DropdownMenu>
								</FieldContent>
								<FieldError
									errors={field.state.meta.errors.map((e) => ({
										message: e?.toString(),
									}))}
								/>
							</Field>
						)}
					</form.Field>

					<form.Field name="access_token">
						{(field) => (
							<Field>
								<FieldLabel>Access Token</FieldLabel>
								<FieldContent>
									<PasswordInput
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										disabled={!canUpdate}
										placeholder={
											config.is_connected ? "••••••••••••" : "Enter your token"
										}
									/>
								</FieldContent>
								<FieldDescription>
									Enter your Personal Access Token from the POS back office.
								</FieldDescription>
								<FieldError
									errors={field.state.meta.errors.map((e) => ({
										message: e?.toString(),
									}))}
								/>
							</Field>
						)}
					</form.Field>

					<form.Subscribe
						selector={(state) => [state.canSubmit, state.isSubmitting]}
					>
						{([canSubmit, isSubmitting]) => (
							<Button
								type="submit"
								disabled={
									!canSubmit || isSubmitting || mutation.isPending || !canUpdate
								}
							>
								{mutation.isPending && (
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								)}
								{config.is_connected ? "Update & Re-verify" : "Connect POS"}
							</Button>
						)}
					</form.Subscribe>
				</form>
			</CardContent>
		</Card>
	);
}
