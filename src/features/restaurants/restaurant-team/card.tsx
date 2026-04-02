import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatUtcToMyt } from "@/lib/datetime";
import { cn } from "@/lib/utils";
import type { RestaurantMember } from "@/server/api/restaurant-team/schema";
import {
	type RestaurantMemberActionHandlers,
	RestaurantMemberActionMenu,
} from "./data/action-menu";

interface RestaurantMemberCardProps
	extends React.ComponentPropsWithoutRef<typeof Card> {
	member: RestaurantMember;
	canManage: boolean;
	actions: RestaurantMemberActionHandlers;
}

export function RestaurantMemberCard({
	member,
	canManage,
	actions,
	className,
	...props
}: RestaurantMemberCardProps) {
	const role = member.role;

	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
				<div className="space-y-1">
					<CardTitle className="text-base font-bold">
						{member.user_details.name}
					</CardTitle>
					<p className="text-xs text-muted-foreground">
						{member.user_details.email}
					</p>
				</div>
				<RestaurantMemberActionMenu
					member={member}
					canManage={canManage}
					actions={actions}
				/>
			</CardHeader>
			<CardContent className="p-4 pt-0">
				<div className="flex items-center justify-between">
					<Badge
						variant={
							role === "owner"
								? "default"
								: role === "admin"
									? "secondary"
									: "outline"
						}
						className="capitalize"
					>
						{role}
					</Badge>
					<p className="text-xs text-muted-foreground">
						Joined {formatUtcToMyt(member.created_at, "MMM dd, yyyy")}
					</p>
				</div>
			</CardContent>
		</Card>
	);
}
