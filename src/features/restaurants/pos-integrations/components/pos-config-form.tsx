import { useForm } from "@tanstack/react-form";
import {
	Activity,
	CheckCircle,
	ChevronDown,
	Link2,
	Loader2,
	RefreshCw,
	Settings2,
	XCircle,
} from "lucide-react";
import { useState } from "react";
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
import { useHealthCheck, usePosConfigMutation } from "../hooks/use-pos-sync";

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
	const healthCheck = useHealthCheck(restaurantId);
	const { canUpdate, canView } = usePosPermissions(restaurantId);

	const [mode, setMode] = useState<"view" | "edit">(
		config.is_connected ? "view" : "edit",
	);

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
			await mutation.mutateAsync(value);
			setMode("view");
		},
	});

	if (mode === "view") {
		return (
			<Card>
				<CardHeader className="flex flex-row items-center justify-between space-y-0">
					<div className="space-y-1">
						<div className="flex items-center gap-2">
							<Activity className="size-5 text-primary" />
							<CardTitle>Connection Status</CardTitle>
						</div>
						<CardDescription>
							Current status of your {getPosBrandLabel(config.brand_name || "")}{" "}
							integration.
						</CardDescription>
					</div>
					<div className="flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={() => healthCheck.mutate()}
							disabled={healthCheck.isPending || !canView}
						>
							{healthCheck.isPending ? (
								<Loader2 className="mr-2 size-3 animate-spin" />
							) : (
								<RefreshCw className="mr-2 size-3" />
							)}
							Check Health
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => setMode("edit")}
							disabled={!canUpdate}
						>
							<Settings2 className="mr-2 size-3" />
							Edit Settings
						</Button>
					</div>
				</CardHeader>
				<CardContent className="flex min-h-[260px] flex-col justify-center space-y-6 pt-4">
					<div className="flex flex-col items-center justify-center space-y-4 rounded-xl border bg-muted/20 py-8">
						{config.is_connected ? (
							<>
								<div className="rounded-full bg-success/10 p-3">
									<CheckCircle className="size-8 text-success" />
								</div>
								<div className="text-center">
									<p className="font-semibold text-lg">Connected</p>
									<p className="text-muted-foreground text-sm">
										DinerzFlow is successfully communicating with your POS.
									</p>
								</div>
							</>
						) : (
							<>
								<div className="rounded-full bg-destructive/10 p-3">
									<XCircle className="size-8 text-destructive" />
								</div>
								<div className="text-center">
									<p className="font-semibold text-lg">Disconnected</p>
									<p className="px-4 text-muted-foreground text-sm">
										Integration is currently offline. Please check your
										credentials.
									</p>
								</div>
							</>
						)}
					</div>

					<div className="flex items-center justify-between px-2 text-[11px] text-muted-foreground italic">
						<p>
							Last verified:{" "}
							{config.updated_at
								? new Date(config.updated_at).toLocaleString()
								: "Never"}
						</p>
						{config.is_connected && (
							<p className="font-medium text-success not-italic">
								System Operational
							</p>
						)}
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					void form.handleSubmit();
				}}
			>
				<CardHeader className="flex flex-row items-center justify-between space-y-0">
					<div className="space-y-1">
						<div className="flex items-center gap-2">
							<Link2 className="size-5 text-primary" />
							<CardTitle>Connection Settings</CardTitle>
						</div>
						<CardDescription>
							Manage your POS provider and authentication credentials.
						</CardDescription>
					</div>
					<div className="flex items-center gap-2">
						{config.is_connected && (
							<Button
								variant="ghost"
								size="sm"
								onClick={() => setMode("view")}
								type="button"
							>
								Cancel
							</Button>
						)}
						<form.Subscribe
							selector={(state) => [state.canSubmit, state.isSubmitting]}
						>
							{([canSubmit, isSubmitting]) => (
								<Button
									type="submit"
									size="sm"
									disabled={
										!canSubmit ||
										isSubmitting ||
										mutation.isPending ||
										!canUpdate
									}
								>
									{mutation.isPending && (
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									)}
									{config.is_connected ? "Update Connection" : "Connect POS"}
								</Button>
							)}
						</form.Subscribe>
					</div>
				</CardHeader>
				<CardContent className="flex min-h-[260px] flex-col justify-center space-y-4 pt-4">
					<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
						<div className="flex flex-col gap-6">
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
													config.is_connected ? "••••••••••••" : "Enter token"
												}
											/>
										</FieldContent>
										<FieldDescription>
											Personal Access Token from your POS back office.
										</FieldDescription>
										<FieldError
											errors={field.state.meta.errors.map((e) => ({
												message: e?.toString(),
											}))}
										/>
									</Field>
								)}
							</form.Field>
						</div>
						{/* Spacer column for balance */}
						<div className="hidden md:block" />
					</div>
				</CardContent>
			</form>
		</Card>
	);
}
