import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Receipt, Webhook, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
	toggleFeatureWebhookFn,
	toggleWebhooksFn,
} from "@/server/api/pos-integrations";
import { usePosIntegrationContext } from "../../context-provider";
import { usePosPermissions } from "../../hooks/use-pos-permissions";

export function WebhookSection() {
	const { config, restaurantId } = usePosIntegrationContext();
	const queryClient = useQueryClient();
	const { canUpdate } = usePosPermissions(restaurantId);
	const [isToggling, setIsToggling] = useState<string | null>(null);

	// Master Webhook State
	const isWebhooksEnabled = config.webhooks?.enabled === true;

	// Feature States
	const isCustomerSyncEnabled =
		config.webhooks?.features?.customer_sync?.enabled === true;
	const isVouchersEnabled =
		config.webhooks?.features?.vouchers?.enabled === true;

	const handleToggleMaster = async (checked: boolean) => {
		try {
			setIsToggling("master");
			await toggleWebhooksFn({ data: { restaurantId, enabled: checked } });
			toast.success(`Webhooks ${checked ? "enabled" : "disabled"}`);
			await queryClient.invalidateQueries({
				queryKey: ["restaurants", restaurantId, "pos-integrations", "config"],
			});
		} catch (_error) {
			toast.error("Failed to update webhook configuration");
		} finally {
			setIsToggling(null);
		}
	};

	const handleToggleFeature = async (feature: string, enabled: boolean) => {
		try {
			setIsToggling(feature);
			await toggleFeatureWebhookFn({
				data: { restaurantId, feature, enabled },
			});
			toast.success(`Real-time ${feature} ${enabled ? "enabled" : "disabled"}`);

			await queryClient.invalidateQueries({
				queryKey: ["restaurants", restaurantId, "pos-integrations", "config"],
			});
		} catch (_error) {
			toast.error(`Failed to toggle ${feature} sync`);
		} finally {
			setIsToggling(null);
		}
	};

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center gap-2">
					<Webhook className="size-5 text-primary" />
					<CardTitle>Webhooks & Automation</CardTitle>
				</div>
				<CardDescription>
					Automate data flow between DinerzFlow and your POS in real-time.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-6">
				{/* Master Toggle */}
				<div className="flex items-center justify-between rounded-lg border bg-muted/20 p-4">
					<div className="space-y-0.5">
						<p className="font-medium text-sm">Enable Webhooks</p>
						<p className="text-muted-foreground text-xs">
							Allow DinerzFlow to receive live updates from your POS.
						</p>
					</div>
					<div className="flex items-center gap-3">
						{isToggling === "master" && (
							<Loader2 className="size-4 animate-spin text-muted-foreground" />
						)}
						<Switch
							checked={isWebhooksEnabled}
							onCheckedChange={handleToggleMaster}
							disabled={
								!config.is_connected || isToggling !== null || !canUpdate
							}
						/>
					</div>
				</div>

				{/* Feature Toggles - only show if master is enabled */}
				{isWebhooksEnabled && (
					<div className="space-y-4 pt-2">
						<div className="px-1 font-bold text-[10px] text-muted-foreground uppercase tracking-wider">
							Active Integrations
						</div>

						<div className="divide-y rounded-md border">
							{/* Customer Sync */}
							<div className="fade-in slide-in-from-top-1 flex animate-in items-center justify-between p-4 transition-all">
								<div className="flex items-center gap-3">
									<Zap
										className={`size-4 ${isCustomerSyncEnabled ? "fill-primary text-primary" : "text-muted-foreground"}`}
									/>
									<div className="space-y-0.5">
										<p className="font-medium text-sm">
											Customer Synchronization
										</p>
										<p className="text-[11px] text-muted-foreground">
											Instantly sync profiles when they are created or updated
											in your POS.
										</p>
									</div>
								</div>
								<div className="flex items-center gap-3">
									{isToggling === "customer_sync" && (
										<Loader2 className="size-3 animate-spin text-muted-foreground" />
									)}
									<Switch
										checked={isCustomerSyncEnabled}
										onCheckedChange={(checked) =>
											handleToggleFeature("customer_sync", checked)
										}
										disabled={
											!config.is_connected || isToggling !== null || !canUpdate
										}
									/>
								</div>
							</div>

							{/* Receipt & Voucher Tracking */}
							<div className="fade-in slide-in-from-top-1 flex animate-in items-center justify-between p-4 transition-all">
								<div className="flex items-center gap-3">
									<Receipt
										className={`size-4 ${isVouchersEnabled ? "text-primary" : "text-muted-foreground"}`}
									/>
									<div className="space-y-0.5">
										<p className="font-medium text-sm">
											Receipt & Voucher Tracking
										</p>
										<p className="text-[11px] text-muted-foreground">
											Track redemptions and usage directly from POS receipts.
										</p>
									</div>
								</div>
								<div className="flex items-center gap-3">
									{isToggling === "vouchers" && (
										<Loader2 className="size-3 animate-spin text-muted-foreground" />
									)}
									<Switch
										checked={isVouchersEnabled}
										onCheckedChange={(checked) =>
											handleToggleFeature("vouchers", checked)
										}
										disabled={
											!config.is_connected || isToggling !== null || !canUpdate
										}
									/>
								</div>
							</div>
						</div>
					</div>
				)}

				{!config.is_connected && (
					<div className="flex items-center justify-center rounded-md border border-destructive/20 bg-destructive/5 p-3 font-medium text-destructive text-xs">
						Connection Required to configure webhooks
					</div>
				)}
			</CardContent>
		</Card>
	);
}
