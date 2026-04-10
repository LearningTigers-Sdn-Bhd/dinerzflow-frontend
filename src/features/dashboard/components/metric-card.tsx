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
				<h3 className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider">
					{title}
				</h3>
				<Icon className="size-3.5 text-primary" />
			</div>
			<div className="p-3 pt-0">
				<div className="font-black text-foreground text-xl tracking-tight">
					{numberFormatter.format(value)}
				</div>
				<p className="mt-0.5 line-clamp-1 font-medium text-[10px] text-muted-foreground">
					{description}
				</p>
			</div>
		</div>
	);
}
