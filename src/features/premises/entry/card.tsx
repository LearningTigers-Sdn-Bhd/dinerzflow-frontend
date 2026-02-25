import { format } from "date-fns";
import type React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Premise } from "@/server/api/premises/schema";
import { PremiseActionMenu } from "./data/action-menu";

type PremiseCardProps = React.ComponentPropsWithoutRef<typeof Card> & {
	premise: Premise;
};

export function PremiseCard({
	premise,
	className,
	...props
}: PremiseCardProps) {
	const isArchived = premise.deleted_at !== null;

	return (
		<Card className={cn("overflow-hidden bg-card", className)} {...props}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2">
				<div className="space-y-1">
					<CardTitle className="text-base font-bold">{premise.name}</CardTitle>
					<p className="text-xs text-muted-foreground">
						Created {format(new Date(premise.created_at), "MMM d, yyyy")}
					</p>
				</div>
				<PremiseActionMenu premise={premise} />
			</CardHeader>
			<CardContent className="p-4 pt-0">
				<div className="flex flex-col gap-2">
					<div className="text-sm text-muted-foreground line-clamp-1">
						{premise.description || "No description"}
					</div>
					<div className="flex items-center gap-2">
						<Badge variant={isArchived ? "outline" : "default"}>
							{isArchived ? "Archived" : "Visible"}
						</Badge>
						<Badge variant={premise.active_status ? "default" : "secondary"}>
							{premise.active_status ? "Active" : "Inactive"}
						</Badge>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
