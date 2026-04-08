import type { LucideIcon } from "lucide-react";

interface ImpactCardProps {
	title: string;
	points: string[];
	icon: LucideIcon;
	className?: string;
}

export function ImpactCard({
	title,
	points,
	icon: Icon,
	className,
}: ImpactCardProps) {
	return (
		<div
			className={`group relative h-[360px] sm:h-[380px] lg:h-[400px] bg-white px-6 pt-6 pb-10 rounded-none flex flex-col justify-between items-start ${className ?? ""}`}
		>
			<div>
				<Icon className="h-16 w-16 text-rose-600" strokeWidth={1.5} />
			</div>

			<div className="w-full">
				<h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 mb-4 leading-none">
					{title}
				</h3>

				<ul className="w-full space-y-2 text-slate-600 font-medium">
					{points.map((point) => (
						<li key={point} className="flex items-start gap-3 leading-relaxed">
							<span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-rose-500" />
							<span>{point}</span>
						</li>
					))}
				</ul>
			</div>

			<div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
		</div>
	);
}
