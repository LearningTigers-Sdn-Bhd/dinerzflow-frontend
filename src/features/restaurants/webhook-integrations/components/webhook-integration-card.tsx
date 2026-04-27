import { useForm } from "@tanstack/react-form";
import { Check, Clipboard, Edit2, Globe, Loader2, X } from "lucide-react";
import { useState } from "react";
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
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
import { useUpdateWebhookIntegrationMutation } from "@/server/api/webhook-integrations";
import {
	updateWebhookIntegrationSchema,
	type WebhookIntegration,
} from "@/server/api/webhook-integrations/schema";

interface WebhookIntegrationCardProps {
	publicId: string;
	webhook: WebhookIntegration;
}

const FEATURE_LABELS: Record<string, string> = {
	customer: "Customer",
	voucher: "Voucher",
	table_reservation: "Table Reservation",
};

const FEATURE_DESCRIPTIONS: Record<string, string> = {
	customer: "Triggered when a customer is created or updated.",
	voucher: "Triggered when a voucher is redeemed or distributed.",
	table_reservation: "Triggered when a reservation is created or modified.",
};

export function WebhookIntegrationCard({
	publicId,
	webhook,
}: WebhookIntegrationCardProps) {
	const [isEditing, setIsEditing] = useState(false);
	const [copied, setCopied] = useState(false);
	const updateMutation = useUpdateWebhookIntegrationMutation(publicId);

	const handleCopy = () => {
		navigator.clipboard.writeText(webhook.webhook_url || "");
		setCopied(true);
		toast.success("URL copied to clipboard");
		setTimeout(() => setCopied(false), 2000);
	};

	const form = useForm({
		defaultValues: {
			feature: webhook.feature,
			webhook_url: webhook.webhook_url ?? "",
		},
		validators: {
			onChange: ({ value }) => {
				const result = updateWebhookIntegrationSchema.safeParse(value);
				if (result.success) return undefined;
				return {
					form: undefined,
					fields: result.error.flatten().fieldErrors,
				};
			},
		},
		onSubmit: async ({ value }) => {
			try {
				await updateMutation.mutateAsync(value);
				toast.success(
					value.webhook_url
						? `Successfully updated ${FEATURE_LABELS[webhook.feature]} integration URL.`
						: `Successfully cleared ${FEATURE_LABELS[webhook.feature]} integration URL.`,
				);
				setIsEditing(false);
			} catch (_error) {
				toast.error("Failed to update integration URL. Please try again.");
			}
		},
	});

	return (
		<Card className="flex w-full flex-col border-border/60 shadow-sm transition-all hover:shadow-md">
			<CardHeader className="pb-4">
				<CardTitle className="text-lg">
					{FEATURE_LABELS[webhook.feature]} Integration
				</CardTitle>
				<CardDescription>
					{FEATURE_DESCRIPTIONS[webhook.feature]}
				</CardDescription>
			</CardHeader>

			<CardContent>
				<form
					id={`webhook-integration-form-${webhook.feature}`}
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
				>
					<form.Field name="webhook_url">
						{(field) => (
							<div className="space-y-2">
								<InputGroup className="h-10 border-border/50 bg-muted/20 shadow-none transition-all group-hover:border-border">
									<InputGroupAddon align="inline-start" className="pl-3">
										<Globe className="h-4 w-4 text-muted-foreground/60" />
									</InputGroupAddon>
									<InputGroupInput
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="https://api.example.com/webhook"
										className="px-2 font-mono text-muted-foreground/80 text-sm"
										readOnly={!isEditing}
										autoFocus={isEditing}
									/>
									{!isEditing && webhook.webhook_url && (
										<InputGroupAddon align="inline-end" className="pr-1">
											<InputGroupButton
												variant="ghost"
												size="icon-xs"
												onClick={handleCopy}
												className="h-7 w-7 transition-colors hover:bg-background"
											>
												{copied ? (
													<Check className="h-3.5 w-3.5 text-green-600" />
												) : (
													<Clipboard className="h-3.5 w-3.5" />
												)}
											</InputGroupButton>
										</InputGroupAddon>
									)}
								</InputGroup>
								{isEditing && field.state.meta.errors ? (
									<p className="pl-1 font-medium text-[11px] text-destructive">
										{field.state.meta.errors.join(", ")}
									</p>
								) : null}
							</div>
						)}
					</form.Field>
				</form>
			</CardContent>

			<CardFooter className="pt-2">
				{!isEditing ? (
					<Button
						type="button"
						variant="outline"
						size="lg"
						className="w-full gap-2 border-border/50 hover:bg-muted/50"
						onClick={() => setIsEditing(true)}
					>
						<Edit2 className="size-3.5" />
						{webhook.webhook_url ? "Edit URL" : "Configure URL"}
					</Button>
				) : (
					<div className="grid w-full grid-cols-2 gap-3">
						<form.Subscribe
							selector={(state) => [state.canSubmit, state.isSubmitting]}
						>
							{([canSubmit, isSubmitting]) => (
								<Button
									form={`webhook-integration-form-${webhook.feature}`}
									type="submit"
									size="lg"
									className="gap-2"
									disabled={!canSubmit || isSubmitting}
								>
									{isSubmitting ? (
										<Loader2 className="size-3.5 animate-spin" />
									) : (
										<Check className="size-3.5" />
									)}
									Save
								</Button>
							)}
						</form.Subscribe>
						<Button
							type="button"
							variant="ghost"
							size="lg"
							className="gap-2"
							onClick={() => {
								form.reset();
								setIsEditing(false);
							}}
						>
							<X className="size-3.5" />
							Cancel
						</Button>
					</div>
				)}
			</CardFooter>
		</Card>
	);
}
