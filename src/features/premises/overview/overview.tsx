import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { usePremisePermissions } from "@/features/premises/hooks/use-premise-permissions";
import type { Premise } from "@/server/api/premises/schema";

export function OverviewDetails({ premise }: { premise: Premise }) {
	const isArchived = premise.deleted_at !== null;
	const { canEditPremise } = usePremisePermissions(premise);

	return (
		<div className="grid gap-4 md:grid-cols-2">
			<Card>
				<CardHeader>
					<CardTitle className="text-sm font-medium">
						Basic Information
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Name</Label>
						<p className="text-sm font-medium">{premise.name}</p>
					</div>
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Slug</Label>
						<p className="text-sm font-mono">{premise.slug}</p>
					</div>
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Description</Label>
						<p className="text-sm">
							{premise.description || "No description provided."}
						</p>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-sm font-medium">
						Status & Settings
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					{canEditPremise && (
						<>
							<div className="flex items-center justify-between">
								<Label className="text-xs text-muted-foreground">
									Visibility
								</Label>
								<Badge variant={isArchived ? "outline" : "default"}>
									{isArchived ? "Archived" : "Visible"}
								</Badge>
							</div>
							<div className="flex items-center justify-between">
								<Label className="text-xs text-muted-foreground">
									Payment Status
								</Label>
								<Badge
									variant={premise.payment_status ? "default" : "secondary"}
								>
									{premise.payment_status ? "Paid" : "Unpaid"}
								</Badge>
							</div>
						</>
					)}
					<div className="flex items-center justify-between">
						<Label className="text-xs text-muted-foreground">Activity</Label>
						<Badge variant={premise.active_status ? "default" : "secondary"}>
							{premise.active_status ? "Active" : "Inactive"}
						</Badge>
					</div>
					<div className="space-y-1">
						<Label className="text-xs text-muted-foreground">Webhook URL</Label>
						<p
							className="text-sm truncate font-mono"
							title={premise.webhook_url || "None"}
						>
							{premise.webhook_url || "Not configured"}
						</p>
					</div>
					<div className="space-y-1 pt-2">
						<Label className="text-xs text-muted-foreground">Created At</Label>
						<p className="text-xs">
							{format(new Date(premise.created_at), "PPPP p")}
						</p>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
