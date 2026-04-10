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
			className={`group relative flex h-[360px] flex-col items-start justify-between rounded-none bg-white px-6 pt-6 pb-10 sm:h-[380px] lg:h-[400px] ${className ?? ""}`}
		>
			<div>
				<Icon className="h-16 w-16 text-rose-600" strokeWidth={1.5} />
			</div>

			<div className="w-full">
				<h3 className="mb-4 font-black text-2xl text-slate-900 uppercase leading-none tracking-tighter">
					{title}
				</h3>

				<ul className="w-full space-y-2 font-medium text-slate-600">
					{points.map((point) => (
						<li key={point} className="flex items-start gap-3 leading-relaxed">
							<span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-rose-500" />
							<span>{point}</span>
						</li>
					))}
				</ul>
			</div>

			<div className="pointer-events-none absolute inset-0 opacity-0 ring-2 ring-primary ring-inset transition-opacity duration-300 group-hover:opacity-100" />
		</div>
	);
}
