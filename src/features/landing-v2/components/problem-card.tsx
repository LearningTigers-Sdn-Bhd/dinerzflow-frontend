import type { LucideIcon } from "lucide-react";

interface ProblemCardProps {
	title: string;
	description: string;
	icon: LucideIcon;
	iconClassName?: string;
	index: number;
}

export function ProblemCard({
	title,
	description,
	icon: Icon,
	iconClassName = "text-rose-600",
	index,
}: ProblemCardProps) {
	const textColor = iconClassName.includes("text-")
		? iconClassName
		: "text-rose-600";

	return (
		<div className="group relative flex flex-col overflow-hidden border border-slate-200 bg-white p-6 transition-all duration-300 hover:border-slate-900 sm:p-8">
			{/* Editorial Numbering */}
			<div className="mb-6 flex items-baseline justify-between sm:mb-8">
				<span className="font-serif text-3xl text-slate-200 italic transition-colors duration-300 group-hover:text-rose-600 sm:text-4xl">
					{String(index).padStart(2, "0")}
				</span>
				<div
					className={`${textColor} opacity-20 transition-opacity duration-300 group-hover:opacity-100`}
				>
					<Icon className="h-6 w-6 sm:h-8 sm:w-8" strokeWidth={1.5} />
				</div>
			</div>

			<div className="relative z-10 flex flex-1 flex-col">
				<h3 className="mb-4 font-medium font-serif text-slate-900 text-xl tracking-tight transition-colors duration-300 group-hover:text-rose-600 sm:text-2xl">
					{title}
				</h3>

				<div className="relative border-slate-100 border-t pt-4">
					<p className="font-sans text-slate-600 text-sm leading-relaxed transition-colors duration-300 group-hover:text-slate-900 sm:text-base">
						{description}
					</p>
				</div>
			</div>

			{/* Subtle decorative line */}
			<div className="absolute top-0 right-0 -z-0 h-16 w-16 border-slate-100 border-t border-r transition-all duration-300 group-hover:border-rose-100 sm:h-24 sm:w-24" />
		</div>
	);
}
