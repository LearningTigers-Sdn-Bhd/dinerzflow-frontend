import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PremiseMember } from "@/server/api/premise-team/schema";
import { PremiseMemberActionMenu } from "./data/action-menu";

interface PremiseMemberCardProps
	extends React.ComponentPropsWithoutRef<typeof Card> {
	member: PremiseMember;
}

export function PremiseMemberCard({
	member,
	className,
	...props
}: PremiseMemberCardProps) {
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
				<PremiseMemberActionMenu member={member} />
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
						Joined {format(new Date(member.created_at), "MMM d, yyyy")}
					</p>
				</div>
			</CardContent>
		</Card>
	);
}
