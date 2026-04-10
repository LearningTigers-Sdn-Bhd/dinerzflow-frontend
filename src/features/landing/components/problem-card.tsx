import type { LucideIcon } from "lucide-react";

interface ProblemCardProps {
	title: string;
	description: string;
	icon: LucideIcon;
	iconClassName?: string;
	offset?: boolean;
	index: number;
}

export function ProblemCard({
	title,
	description,
	icon: Icon,
	iconClassName = "text-rose-600",
	offset = false,
	index,
}: ProblemCardProps) {
	// Fallback text color extraction
	const textColor = iconClassName.includes("text-")
		? iconClassName
		: "text-rose-600";

	return (
		<div
			className={`group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-slate-100/80 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1.5 hover:border-slate-200/60 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08),0_0_20px_rgba(0,0,0,0.03)] sm:p-8 ${
				offset ? "lg:-mr-12 lg:ml-12" : ""
			}`}
		>
			{/* Icon Background Layer on the Right Corner */}
			<div
				className={`absolute -top-8 -right-8 z-0 opacity-[0.03] transition-transform duration-700 group-hover:rotate-12 group-hover:scale-110 group-hover:opacity-[0.06] ${textColor}`}
			>
				<Icon className="h-64 w-64" strokeWidth={1.5} />
			</div>

			{/* Foreground Layout Column */}
			<div className="relative z-10 flex h-full flex-col">
				{/* Top Section: Index & Tiny Divider */}
				<div className="mb-6 flex flex-col items-start gap-3">
					<span className="font-black text-5xl text-slate-100 tracking-tighter transition-colors duration-500 group-hover:text-slate-200">
						{String(index).padStart(2, "0")}
					</span>
					{/* Tiny divider with 70% opacity, inherits color from textColor wrapper */}
					<div className={textColor}>
						<div className="h-1 w-10 rounded-full bg-current opacity-70" />
					</div>
				</div>

				{/* Middle Section: Title */}
				<h3
					className={`mb-4 font-black text-xl uppercase leading-tight tracking-tighter sm:text-2xl ${textColor}`}
				>
					{title}
				</h3>

				{/* Bottom Section: Description with Quote Overlay */}
				<div className="relative mt-auto pt-2 pr-6 pb-2 pl-6">
					<span className="absolute -top-6 left-0 select-none font-bold font-serif text-6xl text-slate-200 italic leading-none">
						“
					</span>
					<p className="relative z-10 font-medium text-base text-slate-600 leading-relaxed sm:text-lg">
						{description}
					</p>
					<span className="absolute right-0 -bottom-8 select-none font-bold font-serif text-6xl text-slate-200 italic leading-none">
						”
					</span>
				</div>
			</div>
		</div>
	);
}
