import {
	ArrowDownToLine,
	ArrowLeftRight,
	ArrowUpToLine,
	Loader2,
	RefreshCw,
	Trash2,
	Users,
} from "lucide-react";
import { useState } from "react";
import { ConfirmModal } from "@/components/modal/confirm-modal";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useModal } from "@/hooks/use-modal";
import type { CustomerSyncType } from "@/server/api/pos-integrations";
import { usePosIntegrationContext } from "../../context-provider";
import { usePosPermissions } from "../../hooks/use-pos-permissions";
import { useSyncCustomers } from "../../hooks/use-pos-sync";
import { usePosSyncStore } from "../../store";

export function CustomerSyncSection() {
	const { config, restaurantId, refreshConfig } = usePosIntegrationContext();
	const [syncType, setSyncType] = useState<CustomerSyncType>("all");
	const syncMutation = useSyncCustomers(restaurantId);
	const isSyncing = usePosSyncStore((state) => state.isSyncing);
	const { canSync, canUnsync } = usePosPermissions(restaurantId);
	const { open } = useModal();

	const syncOptions = [
		{
			id: "all",
			label: "Bidirectional",
			description: "Sync all changes in both directions.",
			icon: ArrowLeftRight,
			disabled: !canSync,
		},
		{
			id: "pull",
			label: "Pull from POS",
			description: "Only import new customers from your POS.",
			icon: ArrowDownToLine,
			disabled: !canSync,
		},
		{
			id: "push",
			label: "Push to POS",
			description: "Only export local customers to your POS.",
			icon: ArrowUpToLine,
			disabled: !canSync,
		},
		{
			id: "delete",
			label: "Unsync All",
			description:
				"Disconnect all linked customers. This will NOT delete the customers from DinerzFlow, it only destroys the POS mapping.",
			icon: Trash2,
			disabled: !canUnsync,
		},
	];

	const currentOption =
		syncOptions.find((o) => o.id === syncType) || syncOptions[0];

	const handleAction = () => {
		if (syncType === "delete") {
			open({
				title: "Unsync Customers?",
				description:
					"This will disconnect all POS-synced customer records. The customers will remain in DinerzFlow, but the link to Loyverse will be removed. Are you sure?",
				size: "sm",
				Content: ConfirmModal,
				payload: {
					confirmLabel: "Unsync",
					variant: "destructive",
					onConfirm: async () => {
						await syncMutation.mutateAsync("delete");
						await refreshConfig();
					},
				},
			});
		} else {
			syncMutation.mutate(syncType);
		}
	};

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center gap-2">
					<Users className="size-5 text-primary" />
					<CardTitle>Customer Synchronization</CardTitle>
				</div>
				<CardDescription>
					Choose how you want to synchronize customer profiles between systems.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-6">
				<Tabs
					value={syncType}
					onValueChange={(v) => setSyncType(v as CustomerSyncType)}
					className="w-full"
				>
					<TabsList className="grid w-full grid-cols-4">
						{syncOptions.map((opt) => (
							<TabsTrigger
								key={opt.id}
								value={opt.id}
								className="gap-2"
								disabled={opt.disabled}
							>
								<opt.icon className="size-3.5" />
								<span className="hidden sm:inline">{opt.label}</span>
								<span className="sm:hidden">{opt.label.split(" ")[0]}</span>
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>

				<div className="rounded-xl border bg-muted/20 p-6">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div className="space-y-1">
							<p className="font-medium text-sm">{currentOption?.label} Mode</p>
							<p className="max-w-md text-muted-foreground text-xs leading-relaxed">
								{currentOption?.description}
							</p>
						</div>

						<Button
							variant={syncType === "delete" ? "destructive" : "default"}
							size="lg"
							className="shrink-0"
							onClick={handleAction}
							disabled={
								!config.is_connected || isSyncing || currentOption.disabled
							}
						>
							{isSyncing ? (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							) : syncType === "delete" ? (
								<Trash2 className="mr-2 h-4 w-4" />
							) : (
								<RefreshCw className="mr-2 h-4 w-4" />
							)}
							{isSyncing
								? "Processing..."
								: syncType === "delete"
									? "Unsync Now"
									: "Trigger Sync"}
						</Button>
					</div>
				</div>

				<div className="flex items-center justify-between px-2 text-muted-foreground text-xs italic">
					<p>
						{config.updated_at
							? `Last activity: ${new Date(config.updated_at).toLocaleString()}`
							: "No recent synchronization activity."}
					</p>
					{!config.is_connected && (
						<p className="font-medium text-destructive not-italic">
							Connection Required
						</p>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
