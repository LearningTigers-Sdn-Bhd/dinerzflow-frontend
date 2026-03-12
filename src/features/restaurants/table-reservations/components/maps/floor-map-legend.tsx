const LEGEND_ITEMS = [
	{ color: "bg-slate-400", label: "Active" },
	{ color: "bg-red-500", label: "Maintenance" },
] as const;

export function FloorMapLegend() {
	return (
		<div className="absolute top-4 left-4 flex items-center gap-4 bg-background/80 backdrop-blur-sm px-3 py-1.5 rounded-lg border shadow-sm z-10">
			{LEGEND_ITEMS.map(({ color, label }) => (
				<div key={label} className="flex items-center gap-2">
					<div className={`size-3 rounded-full ${color}`} />
					<span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
						{label}
					</span>
				</div>
			))}
		</div>
	);
}
