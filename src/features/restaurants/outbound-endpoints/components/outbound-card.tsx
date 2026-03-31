import { useForm } from "@tanstack/react-form";
import { Check, Edit2, Globe, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRestaurantFeatures } from "@/features/restaurants/hooks/use-restaurant-features";
import { useUpdateWebhookOutboundMutation } from "@/server/api/webhook-outbounds";
import {
	updateWebhookOutboundSchema,
	type WebhookOutbound,
} from "@/server/api/webhook-outbounds/schema";

interface OutboundCardProps {
	publicId: string;
	webhook: WebhookOutbound;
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

export function OutboundCard({ publicId, webhook }: OutboundCardProps) {
	const [isEditing, setIsEditing] = useState(false);
	const { isTableReservationEnabled } = useRestaurantFeatures(publicId);
	const updateMutation = useUpdateWebhookOutboundMutation(publicId);

	const isEnabled =
		webhook.feature !== "table_reservation" || isTableReservationEnabled;

	const form = useForm({
		defaultValues: {
			feature: webhook.feature,
			webhook_url: webhook.webhook_url ?? "",
		},
		validators: {
			onChange: ({ value }) => {
				const result = updateWebhookOutboundSchema.safeParse(value);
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
					`Successfully updated ${FEATURE_LABELS[webhook.feature]} webhook URL.`,
				);
				setIsEditing(false);
			} catch (_error) {
				toast.error("Failed to update webhook URL. Please try again.");
			}
		},
	});

	return (
		<Card className="flex flex-col h-full shadow-md transition-all hover:shadow-lg">
			<CardHeader className="pb-4">
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<div className="p-2 bg-primary/10 rounded-lg">
							<Globe className="size-5 text-primary" />
						</div>
						<CardTitle className="text-lg">
							{FEATURE_LABELS[webhook.feature]}
						</CardTitle>
					</div>
					{!isEnabled && (
						<Badge
							variant="secondary"
							className="text-[10px] uppercase font-bold"
						>
							Feature Disabled
						</Badge>
					)}
				</div>
				<CardDescription className="pt-2 min-h-[40px]">
					{FEATURE_DESCRIPTIONS[webhook.feature]}
				</CardDescription>
			</CardHeader>

			<CardContent className="flex-1 flex flex-col gap-4">
				{!isEditing ? (
					<div className="space-y-3">
						<div className="space-y-1">
							<Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold">
								Endpoint URL
							</Label>
							<div className="p-3 bg-muted/50 rounded-lg border border-border/50 break-all text-sm font-mono min-h-[44px] flex items-center">
								{webhook.webhook_url || (
									<span className="text-muted-foreground italic">
										Not configured
									</span>
								)}
							</div>
						</div>
						<Button
							variant="outline"
							size="sm"
							className="w-full gap-2 border-primary/20 hover:border-primary/40 hover:bg-primary/5"
							onClick={() => setIsEditing(true)}
						>
							<Edit2 className="size-3.5" />
							{webhook.webhook_url ? "Edit URL" : "Configure URL"}
						</Button>
					</div>
				) : (
					<form
						onSubmit={(e) => {
							e.preventDefault();
							e.stopPropagation();
							form.handleSubmit();
						}}
						className="space-y-4"
					>
						<form.Field name="webhook_url">
							{(field) => (
								<div className="space-y-2">
									<Label
										htmlFor={field.name}
										className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold"
									>
										New Endpoint URL
									</Label>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="https://api.example.com/webhook"
										className="font-mono text-sm"
										autoFocus
									/>
									{field.state.meta.errors ? (
										<p className="text-[11px] text-destructive font-medium">
											{field.state.meta.errors.join(", ")}
										</p>
									) : null}
								</div>
							)}
						</form.Field>

						<div className="flex items-center gap-2">
							<form.Subscribe
								selector={(state) => [state.canSubmit, state.isSubmitting]}
							>
								{([canSubmit, isSubmitting]) => (
									<Button
										type="submit"
										size="sm"
										className="flex-1 gap-2"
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
								size="sm"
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
					</form>
				)}
			</CardContent>
		</Card>
	);
}
