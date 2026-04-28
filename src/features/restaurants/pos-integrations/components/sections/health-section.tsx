import {
	Activity,
	CheckCircle,
	Loader2,
	RefreshCw,
	XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { usePosIntegrationContext } from "../../context-provider";
import { usePosPermissions } from "../../hooks/use-pos-permissions";
import { useHealthCheck } from "../../hooks/use-pos-sync";

export function HealthSection() {
	const { config, restaurantId } = usePosIntegrationContext();
	const healthCheck = useHealthCheck(restaurantId);
	const { canView } = usePosPermissions(restaurantId);

	return (
		<Card className="h-full">
			<CardHeader>
				<div className="flex items-center gap-2">
					<Activity className="size-5 text-primary" />
					<CardTitle>System Health</CardTitle>
				</div>
				<CardDescription>
					Monitor the status of your connection to the POS provider.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-6">
				<div className="flex flex-col items-center justify-center space-y-4 rounded-xl border bg-muted/30 py-8">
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
									Verify your credentials to enable integration features.
								</p>
							</div>
						</>
					)}
				</div>

				<div className="flex items-center justify-between">
					<div className="space-y-0.5">
						<p className="font-medium text-sm">Manual Verification</p>
						<p className="text-muted-foreground text-xs">
							Last checked:{" "}
							{config.updated_at
								? new Date(config.updated_at).toLocaleString()
								: "Never"}
						</p>
					</div>
					<Button
						variant="outline"
						size="sm"
						onClick={() => healthCheck.mutate()}
						disabled={healthCheck.isPending || !canView}
					>
						{healthCheck.isPending ? (
							<Loader2 className="mr-2 size-4 animate-spin" />
						) : (
							<RefreshCw className="mr-2 size-4" />
						)}
						{healthCheck.isPending ? "Checking..." : "Check Now"}
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
