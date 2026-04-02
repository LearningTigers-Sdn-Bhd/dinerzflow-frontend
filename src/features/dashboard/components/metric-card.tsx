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
				<h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
					{title}
				</h3>
				<Icon className="size-3.5 text-rose-500" />
			</div>
			<div className="p-3 pt-0">
				<div className="text-xl font-black tracking-tight text-slate-900">
					{numberFormatter.format(value)}
				</div>
				<p className="mt-0.5 line-clamp-1 text-[10px] font-medium text-slate-400">
					{description}
				</p>
			</div>
		</div>
	);
}
