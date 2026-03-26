import { formatDistanceToNow } from "date-fns";
import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Restaurant } from "@/server/api/restaurants/schema";

interface ActivityFeedProps {
	activity: NonNullable<Restaurant["overview"]>["recent_activity"];
}

export function ActivityFeed({ activity }: ActivityFeedProps) {
	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
					Recent Activity
				</h4>
				<Badge
					variant="outline"
					className="text-[10px] uppercase font-bold tracking-tighter"
				>
					Live Feed
				</Badge>
			</div>

			{activity.length > 0 ? (
				<div className="space-y-4">
					{activity.map((item) => (
						<div
							key={`${item.type}-${item.timestamp}-${item.customer_name}`}
							className="flex items-center gap-4 py-0.5"
						>
							<div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
							<div className="flex-1 flex items-center justify-between min-w-0 gap-4">
								<div className="flex items-center gap-1.5 overflow-hidden">
									<p className="text-sm font-medium truncate">
										<span className="font-bold">{item.customer_name}</span>
										{item.type === "customer_log" ? (
											<span className="text-muted-foreground ml-1">
												[{item.action_name}]
											</span>
										) : (
											<span className="text-muted-foreground ml-1">
												redeemed{" "}
												<span className="text-foreground italic font-semibold">
													{item.voucher_name}
												</span>
											</span>
										)}
									</p>
								</div>
								<time className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
									{formatDistanceToNow(new Date(item.timestamp), {
										addSuffix: true,
									})}
								</time>
							</div>
						</div>
					))}
				</div>
			) : (
				<div className="flex flex-col items-center justify-center py-8 text-center bg-muted/10 rounded-lg border border-dashed">
					<History className="h-8 w-8 text-muted-foreground/30 mb-2" />
					<p className="text-sm text-muted-foreground">
						No recent activity found.
					</p>
				</div>
			)}

			{activity.length > 0 && (
				<div className="flex justify-center pt-2">
					<Button
						variant="link"
						size="sm"
						className="text-xs text-muted-foreground hover:text-primary font-medium"
					>
						View All Activity
					</Button>
				</div>
			)}
		</div>
	);
}
