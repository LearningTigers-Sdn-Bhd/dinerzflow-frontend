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
				<h4 className="font-bold text-muted-foreground text-xs uppercase tracking-widest">
					Recent Activity
				</h4>
				<Badge
					variant="outline"
					className="font-bold text-[10px] uppercase tracking-tighter"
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
							<div className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
							<div className="flex min-w-0 flex-1 items-center justify-between gap-4">
								<div className="flex items-center gap-1.5 overflow-hidden">
									<p className="truncate font-medium text-sm">
										<span className="font-bold">{item.customer_name}</span>
										{item.type === "customer_log" ? (
											<span className="ml-1 text-muted-foreground">
												{item.action_description || item.action_name}
											</span>
										) : (
											<span className="ml-1 text-muted-foreground">
												redeemed{" "}
												<span className="font-semibold text-foreground italic">
													{item.voucher_name}
												</span>
											</span>
										)}
									</p>
								</div>
								<time className="shrink-0 whitespace-nowrap text-[11px] text-muted-foreground">
									{formatDistanceToNow(new Date(item.timestamp), {
										addSuffix: true,
									})}
								</time>
							</div>
						</div>
					))}
				</div>
			) : (
				<div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-muted/10 py-8 text-center">
					<History className="mb-2 h-8 w-8 text-muted-foreground/30" />
					<p className="text-muted-foreground text-sm">
						No recent activity found.
					</p>
				</div>
			)}

			{activity.length > 0 && (
				<div className="flex justify-center pt-2">
					<Button
						variant="link"
						size="sm"
						className="font-medium text-muted-foreground text-xs hover:text-primary"
					>
						View All Activity
					</Button>
				</div>
			)}
		</div>
	);
}
