import type { ComponentType } from "react";

const numberFormatter = new Intl.NumberFormat();

export function MetricCard({
	title,
	value,
	description,
	icon: Icon,
}: {
	title: string;
	value: number;
	description: string;
	icon: ComponentType<{ className?: string }>;
}) {
	return (
		<div className="rounded-xl border border-border bg-card shadow-xs">
			<div className="flex flex-row items-center justify-between p-3 pb-1.5">
				<h3 className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">
					{title}
				</h3>
				<Icon className="text-primary size-3.5" />
			</div>
			<div className="p-3 pt-0">
				<div className="text-foreground text-xl font-black tracking-tight">
					{numberFormatter.format(value)}
				</div>
				<p className="text-muted-foreground mt-0.5 line-clamp-1 text-[10px] font-medium">
					{description}
				</p>
			</div>
		</div>
	);
}
