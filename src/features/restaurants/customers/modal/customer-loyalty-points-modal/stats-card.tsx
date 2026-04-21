import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type CustomerLoyaltyPointsStatsCardProps = {
	title: string;
	value: string;
	icon?: LucideIcon;
	valueClassName?: string;
};

export function CustomerLoyaltyPointsStatsCard({
	title,
	value,
	icon: Icon,
	valueClassName,
}: CustomerLoyaltyPointsStatsCardProps) {
	return (
		<Card>
			<CardHeader className="pb-2">
				<CardTitle className="flex items-center gap-2 font-medium text-sm">
					{Icon ? <Icon className="h-4 w-4 text-primary" /> : null}
					{title}
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className={valueClassName ?? "font-bold text-2xl"}>{value}</div>
			</CardContent>
		</Card>
	);
}
