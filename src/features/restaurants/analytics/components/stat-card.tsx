import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
	title: string;
	value: string | number;
	description?: string;
	icon?: LucideIcon;
	className?: string;
	trend?: {
		value: number;
		label: string;
	};
}

export function StatCard({
	title,
	value,
	description,
	icon: Icon,
	className,
	trend,
}: StatCardProps) {
	return (
		<Card className={cn("", className)}>
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<CardTitle className="font-medium text-sm">{title}</CardTitle>
				{Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
			</CardHeader>
			<CardContent>
				<div className="font-bold text-2xl">{value}</div>
				{description && (
					<p className="mt-1 text-muted-foreground text-xs">{description}</p>
				)}
				{trend && (
					<p
						className={cn(
							"mt-1 font-medium text-xs",
							trend.value > 0
								? "text-emerald-500"
								: trend.value < 0
									? "text-rose-500"
									: "text-muted-foreground",
						)}
					>
						{trend.value > 0 ? "+" : ""}
						{trend.value}% {trend.label}
					</p>
				)}
			</CardContent>
		</Card>
	);
}
