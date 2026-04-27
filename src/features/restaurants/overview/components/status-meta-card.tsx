import { Archive, RotateCcw, Settings, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatUtcToMyt } from "@/lib/datetime";
import type { Restaurant } from "@/server/api/restaurants/schema";
import { useOverviewContext } from "../overview-context";
import { QuickButton } from "./quick-button";

interface StatusMetaCardProps {
	restaurant: Restaurant;
}

export function StatusMetaCard({ restaurant }: StatusMetaCardProps) {
	const isArchived = restaurant.lifecycle_state === "archived";
	const {
		permissions: { canEditRestaurant },
		openArchiveConfirm,
		openRestoreConfirm,
		openForceDeleteConfirm,
	} = useOverviewContext();

	return (
		<Card className="border-rose-100/50 shadow-sm">
			<CardHeader className="pb-3">
				<CardTitle className="flex items-center gap-2 font-medium text-sm">
					<Settings className="h-4 w-4 text-rose-500" />
					Status & Meta
				</CardTitle>
				<CardDescription className="text-xs">
					Technical and billing status
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-4">
				<div className="flex items-center justify-between rounded-lg border border-border/50 bg-muted/20 p-2">
					<span className="font-medium text-muted-foreground text-xs uppercase">
						Payment
					</span>
					<Badge
						variant={restaurant.payment_status ? "default" : "secondary"}
						className="font-bold"
					>
						{restaurant.payment_status ? "PAID" : "UNPAID"}
					</Badge>
				</div>

				<div className="space-y-1">
					<Label className="text-[10px] text-muted-foreground uppercase tracking-widest">
						System Created
					</Label>
					<p className="font-mono text-xs">
						{formatUtcToMyt(restaurant.created_at, "dd MMM yyyy HH:mm")}
					</p>
				</div>

				<Separator className="bg-border/40" />

				{canEditRestaurant && (
					<div className="pt-1">
						{isArchived ? (
							<div className="grid grid-cols-2 gap-2">
								<Button
									variant="outline"
									size="sm"
									onClick={() => openRestoreConfirm(restaurant)}
									className="h-8 text-xs"
								>
									<RotateCcw className="mr-1.5 h-3 w-3" />
									Restore
								</Button>
								<Button
									variant="destructive"
									size="sm"
									onClick={() => openForceDeleteConfirm(restaurant)}
									className="h-8 text-xs"
								>
									<Trash2 className="mr-1.5 h-3 w-3" />
									Delete
								</Button>
							</div>
						) : (
							<QuickButton
								icon={Archive}
								title="Archive Restaurant"
								description="Move to archive / Soft delete"
								onClick={() => openArchiveConfirm(restaurant)}
								variant="destructive"
							/>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
