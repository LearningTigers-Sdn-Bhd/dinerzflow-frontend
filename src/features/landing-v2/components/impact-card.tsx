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
			className={`group relative flex flex-col border border-slate-200 bg-white p-10 transition-all duration-300 hover:border-slate-900 ${className ?? ""}`}
		>
			<div className="mb-10">
				<Icon
					className="h-12 w-12 text-slate-300 transition-colors duration-300 group-hover:text-rose-600"
					strokeWidth={1.2}
				/>
			</div>

			<div className="mt-auto">
				<h3 className="mb-6 font-medium font-serif text-2xl text-slate-900 tracking-tight">
					{title}
				</h3>

				<ul className="space-y-4">
					{points.map((point) => (
						<li key={point} className="flex items-start gap-4">
							<div className="mt-2 h-[1px] w-4 bg-rose-600/30 transition-all group-hover:w-6" />
							<span className="font-sans text-slate-600 text-sm leading-relaxed transition-colors group-hover:text-slate-900">
								{point}
							</span>
						</li>
					))}
				</ul>
			</div>

			{/* Brutalist border highlight */}
			<div className="absolute right-0 bottom-0 h-[2px] w-0 bg-rose-600 transition-all duration-500 group-hover:w-full" />
		</div>
	);
}
