const LEGEND_ITEMS = [
	{ color: "bg-slate-400", label: "Active" },
	{ color: "bg-red-500", label: "Maintenance" },
] as const;

export function FloorMapLegend() {
	return (
		<div className="absolute top-4 left-4 z-10 flex items-center gap-4 rounded-lg border bg-background/80 px-3 py-1.5 shadow-sm backdrop-blur-sm">
			{LEGEND_ITEMS.map(({ color, label }) => (
				<div key={label} className="flex items-center gap-2">
					<div className={`size-3 rounded-full ${color}`} />
					<span className="font-bold text-[11px] text-muted-foreground uppercase tracking-wider">
						{label}
					</span>
				</div>
			))}
		</div>
	);
}
